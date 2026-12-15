// Runs before first paint: language and direction from ?lang, so the page never flashes in the wrong script.
document.documentElement.classList.replace('no-js', 'js');
(function () {
  try {
    var l = new URLSearchParams(location.search).get('lang');
    if (l === 'ar') { document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl'; }
    else if (/^(de|fr|it)$/.test(l)) document.documentElement.lang = l;
  } catch (e) {}
})();
