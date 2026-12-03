# Baseline docs preview

Run `DOCS_PREVIEW_DRAFTS=1 npm run build` in the docs preview checkout. Embed a path listed in `src/_data/baselineReviewRoutes.json` with `?baseline_review=1` to activate its Baseline child bridge.

On a machine hosting the preview, set `releaseFile` in the ignored `.baseline-preview.local.json` to the absolute path to Baseline’s `research/review-queue/whole-page-releases/docs.txt`. Set `publicationModuleRoot` to the installed Baseline checkout and `publicationPython` to its Python interpreter if needed. Draft builds validate first, check that no unnamed marker would move, replace `_site`, then publish registered markers through Baseline’s revision-checked API. Builds without local publication configuration leave the markers alone.

To sync the ID to a cutover environment, add its absolute marker path to the optional `existingReleaseFiles` array. Each configured mirror is published through the same API if its main marker file already exists. The preview build leaves absent mirror files and their directories alone.

Run `node tooling/baseline-page-digests.js` to print the current release ID without writing it. On a machine with the publication configuration it also compares every identity with the published markers and exits non-zero if a registered marker would move; see “Moving a review identity” below. The combined `docs.txt` release ID covers home and the Comments overview. Each guide gets its own `docs-<guide-slug>.txt` file in the same release directory. The command prints individual page digests covering their local dependencies, including the complete export directories for desktop and phone clip slots. Pass `--site=<directory>` to print and compare the digests of another build output; that form cannot publish. The script rejects any argument it does not recognize, so `--site <directory>` with a space is an error. A configured mirror receives all guide files after its main `docs.txt` exists.

## Approved clip check

Draft builds read the animator’s current Baseline manifest from the absolute `approvedClipManifest` path in `.baseline-preview.local.json`. Set `DOCS_CLIP_MANIFEST` to override it. A narrowly scoped draft desktop policy also reads `approvedClipLedger` or `DOCS_CLIP_LEDGER`. The Docs callout can retain its exact Final from history. The team guide can show the exact candidate while the connected review note requests it. Neither changes the independent phone approval check. The check runs after Eleventy renders the pages and before the release markers are written.

The placement registry in `tooling/approved-clip-placements.json` maps each rendered slot to its scene. Both layouts must match the current final index SHA-256, the canonical export files, and the authored slot ratios. The rendered page must also load the clip-selection script. The registry pins files and playback scripts for distinct demonstrations with no approved replacement. The unlisted surface review intentionally shows historical exports for visual comparison.


## Moving a review identity

A page’s review identity, and any ruling Matt has given on it, follows the release ID in its marker. So no marker advances unless the command names it.

By default a draft build, and the digest script run alone, refuse a registered marker whose identity would move. The run stops with a non-zero exit before any marker is written and prints one line per marker. A refused build also puts the previously served `_site` back, so the pages being served never get ahead of their identities:

```
Refusing to move 1 Docs review identity; no marker was written.
docs-mcp.txt would move from 1fef8316… to 9c04d2aa…
To advance a marker on purpose, name it: --advance-marker=<marker file name>
```

To advance a marker, name its file with `--advance-marker=`, once per marker:

```
DOCS_PREVIEW_DRAFTS=1 npm run build -- --advance-marker=docs-mcp.txt
```

- A marker that is not named never advances. If any unnamed marker would move, the named ones do not advance either.
- A name that is not one of this checkout’s marker files is an error, and the build stops before it replaces `_site`. So is a marker with no page registered in Baseline.
- `--advance-marker` is the only form. There is no environment variable for it, so nothing left in a shell can advance a marker later.
- A registered marker with nothing published yet also has to be named the first time.
- `node tooling/baseline-page-digests.js --advance-marker=docs-mcp.txt` previews the same decision without writing: it reports `would-advance` for the named marker and still refuses any other that would move.
- A refused build changes nothing that is served. The build fingerprints its finished output while that output is still only staged (`node tooling/baseline-page-digests.js --prebuild`, the last build step, which never writes). On a refusal it discards the staged output and restores the previous `_site`, the same directory with the same bytes; `_build-retention` and the markers are untouched. Rebuild with the markers named to serve the new content.
- The check and the publication are two steps. If publication fails after the check passed, for example because Baseline rejects a write or a marker changed in between, the new `_site` stays in place and the error says which markers were already written. Compare with `node tooling/baseline-page-digests.js` and rebuild.

For one registered marker, run `DOCS_PREVIEW_DRAFTS=1 node tooling/baseline-page-digests.js --repair-marker=docs-<guide-slug>.txt`. Repair publishes the identity of the current `_site` for that marker, moving it if it differs, and touches no other marker. Add `--require-unchanged` to either repair or postbuild to verify the wiring without advancing any marker, including a named one; `DOCS_BASELINE_REQUIRE_UNCHANGED=1` does the same inside `npm run build`. That variable must be `1` or unset: any other value is an error.

## Review identity and preview-only chrome

A page’s review identity follows its content fingerprint, computed in `tooling/baseline-page-fingerprint.js`. Two things are preview-only and left out of the fingerprint:

- the one inline `<script data-baseline-review-bridge>` loader element on the page, cut out by its exact source range;
- the script files that loader loads, matched as `assets/js/review-page-bridge*.js` and `assets/js/review-clip-notes*.js`.

Everything else on the page and in its local assets counts, including whitespace outside the loader. A registered page with no loader, more than one, or a loader that is not an inline script stops the run and names the page. So does a preview-only script referenced from anywhere outside the loader, because it would otherwise run unhashed.

Changing what is hashed changes every digest once. `tooling/baseline-legacy-identities.json` maps the new digest of content that was already published to the release ID it was published under, so a page keeps its identity, and any ruling on it, until its content really changes. The publisher emits the legacy release ID on a table hit and the new digest otherwise; the `identities` field of the printed output shows which happened for each marker. A malformed or duplicate entry stops the run.

Do not edit the table by hand. `tooling/baseline-legacy-identity-evidence.js` writes it, and admits an entry only with evidence: for the served bytes, their previous-rule digest must equal the release ID published now; for a fresh build of the same page, every line that differs from the served bytes must be inside the loader element or whitespace-only, and every other fingerprinted file must be identical. The evidence is stored in each entry.

`tooling/baseline-legacy-identities.evidence.json` sits beside the table so the entries can be checked from the repository. It has one record per entry and route: the marker, the route, the previous-rule digest of the served bytes, the new-rule digest, the identity, and every line that differed between the served page and the fresh build, each classified `inside_loader` or `whitespace_only`. The same tool writes it. The run stops if an entry has no matching record for each of its marker’s routes, if a record disagrees with its entry or carries any other classification, or if a record is left over. `baseline-identity-control.test.js` lists the identities published on 2026-11-24 and fails if the committed table maps any marker differently, so a table change always shows up as a test change.
