module.exports = function () {
  const nav = require('../../products').getNavigation();
  // Breadcrumb trail for every page in the nav, keyed by URL: its group,
  // its subgroup if any, then the page itself.
  const crumb = (title, p) => ({ title, url: '/' + p + '/' });
  nav.trails = {};
  for (const group of nav.groups) {
    const groupCrumb = crumb(group.group, group.path);
    const groupTrail = group.headingOnly ? [] : [groupCrumb];
    if (!group.headingOnly) nav.trails[groupCrumb.url] = groupTrail;
    for (const item of group.pages) {
      const itemCrumb = crumb(item.title, item.path);
      const itemTrail = item.headingOnly ? groupTrail : [...groupTrail, itemCrumb];
      if (!item.headingOnly) nav.trails[itemCrumb.url] = itemTrail;
      if (item.children) {
        item.urls = ['/' + item.path + '/', ...item.children.map(child => '/' + child.path + '/')];
        for (const child of item.children) {
          const childCrumb = crumb(child.title, child.path);
          nav.trails[childCrumb.url] = [...itemTrail, childCrumb];
        }
      }
    }
  }
  return nav;
};
