"""Plan Docs marker writes, then delegate every mutation to Baseline."""

import json
import re
import sys
from pathlib import Path


def load_candidate(module_root):
    if not module_root.is_absolute() or module_root.resolve() != module_root:
        raise ValueError('publicationModuleRoot must be an absolute, nonsymlink directory')
    module = module_root / 'relay_growth_model/review_publication.py'
    if not module.is_file() or module.resolve() != module:
        raise ValueError(f'No Baseline publication module under {module_root}')
    sys.path.insert(0, str(module_root))
    from relay_growth_model import review_publication
    if Path(review_publication.__file__) != module:
        raise ValueError('Expected the configured Baseline publication module')
    return review_publication


def checked_target(target, release_directory):
    root = Path(target['root'])
    marker = target['marker']
    if not root.is_absolute() or root.resolve(strict=True) != root or not root.is_dir():
        raise ValueError(f'Unsafe Baseline data root: {root}')
    if not re.fullmatch(r'docs(?:-[a-z0-9.\-]+)?\.txt', marker):
        raise ValueError(f'Invalid Docs marker name: {marker}')
    if not re.fullmatch(r'[a-f0-9]{64}', target['release_id']):
        raise ValueError(f'Invalid Docs release digest for {marker}')
    if (root / release_directory / marker).resolve() != root / release_directory / marker:
        raise ValueError(f'Unsafe Baseline marker path for {marker}')
    return root, marker


def named_markers(request):
    advance = request.get('advance') or []
    if not isinstance(advance, list) or not all(isinstance(name, str) for name in advance):
        raise ValueError('advance must be a list of marker file names')
    rendered = {target['marker'] for target in request['targets']}
    unknown = sorted(set(advance) - rendered)
    if unknown:
        raise ValueError('Named to advance but not a rendered Docs marker: ' + ', '.join(unknown))
    return set(advance)


def plan_publications(publication, request):
    """Decide every target before any write.

    A registered marker whose published release ID differs from the rendered one
    moves the review identity of its pages. That is refused unless the marker is
    selected for repair or named in the request's advance list.
    """
    from relay_growth_model.review_changes import review_transaction
    from relay_growth_model.review_pages import RELEASE_DIRECTORY

    advance = named_markers(request)
    prepared = []
    failures = []
    would_move = []
    keys = set()
    for target in request['targets']:
        try:
            root, marker = checked_target(target, RELEASE_DIRECTORY)
            key = (root, marker)
            if key in keys:
                raise ValueError(f'Duplicate publication target: {root}/{marker}')
            keys.add(key)
            with review_transaction(root):
                source = publication.PublicationSource(root, 'page', marker)
                bindings = [entry for entry in source.pages if publication.marker_name(entry) == marker]
                if not bindings:
                    if request['selected']:
                        raise ValueError(f'{marker} has no registered Docs page')
                    if marker in advance:
                        raise ValueError(f'{marker} is named to advance but has no registered Docs page')
                    prepared.append((root, marker, 'unregistered', None, False))
                    continue
                urls = [entry['page_review']['url'] for entry in bindings]
                if sorted(urls) != sorted(target['urls']):
                    raise ValueError(f'{marker} binding differs from the rendered routes: {urls}')
                source.current_entries()
                digest, receipts = publication.decode_marker(source.raw) if source.raw is not None else (None, {})
                command = target.get('command')
                changes = digest != target['release_id']
                if request.get('require_unchanged') and (command is not None or changes):
                    raise ValueError(f'{marker} would change; refusing unchanged-only verification')
                if changes and request['selected'] is not True and marker not in advance:
                    would_move.append(f'{marker} would move from {digest or "no published identity"} to {target["release_id"]}')
                    continue
                if command is not None:
                    if (command.get('kind'), command.get('name'), command.get('release_id')) != (
                        'page', marker, target['release_id'],
                    ):
                        raise ValueError(f'Explicit publication does not target rendered digest for {marker}')
                    prepared.append((root, marker, 'explicit', command, changes))
                elif callable(getattr(publication, 'advance_page_marker', None)):
                    prepared.append((root, marker, 'neutral', (target['release_id'], source.revision), changes))
                elif not changes:
                    prepared.append((root, marker, 'unchanged', None, False))
                elif receipts:
                    raise ValueError(f'{marker} has publication receipts; provide an explicit Baseline publication')
                else:
                    raise ValueError(f'{marker} needs a supported neutral refresh or an explicit Baseline publication')
        except (OSError, ValueError, KeyError, TypeError) as error:
            failures.append(str(error))
    problems = []
    if would_move:
        count = len(would_move)
        problems.append(
            f'Refusing to move {count} Docs review identit{"y" if count == 1 else "ies"}; no marker was written.\n'
            + '\n'.join(would_move)
            + '\nTo advance a marker on purpose, name it: --advance-marker=<marker file name>')
    if failures:
        problems.append('Publication preflight failed before updates:\n' + '\n'.join(failures))
    if problems:
        raise ValueError('\n'.join(problems))
    return prepared


def publish(publication, request):
    prepared = plan_publications(publication, request)
    if request.get('check_only') is not False:
        # Comparison only: report the plan and write nothing.
        if request.get('check_only') is not True:
            raise ValueError('check_only must be true or false')
        return [{'root': str(root), 'marker': marker,
                 'status': 'would-advance' if changes else 'unregistered' if action == 'unregistered' else 'unchanged'}
                for root, marker, action, _, changes in prepared]
    results = []
    for root, marker, action, command, _ in prepared:
        result = {'root': str(root), 'marker': marker, 'status': action}
        try:
            if action == 'explicit':
                publication.publish_review(root, command)
            elif action == 'neutral':
                digest, revision = command
                receipt = publication.advance_page_marker(root, marker, digest, source_revision=revision)
                result.update(status='advanced' if receipt['changed'] else 'unchanged',
                              source_revision=receipt['source_revision'])
        except (OSError, ValueError, KeyError, TypeError) as error:
            completed = ', '.join(f'{entry["root"]}/{entry["marker"]}' for entry in results
                                  if entry['status'] in ('explicit', 'advanced'))
            raise ValueError(f'{root}/{marker}: {error}; already committed: {completed or "none"}') from error
        results.append(result)
    return results


def main():
    try:
        request = json.load(sys.stdin)
        publication = load_candidate(Path(request['module_root']))
        print(json.dumps(publish(publication, request)))
    except (ImportError, OSError, ValueError, KeyError, TypeError) as error:
        print(error, file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
