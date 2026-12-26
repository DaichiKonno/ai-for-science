(() => {
  // Only fixed event names, no account information or free text.
  if (location.hostname === 'daichikonno.github.io') {
    const tag = document.createElement('script');
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-CJ6H66G43T';
    tag.async = true;
    document.head.append(tag);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', 'G-CJ6H66G43T', {page_location: location.origin + location.pathname});
  }
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.tagName === 'DETAILS') {
      target.open = true;
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', reveal);
  reveal();
})();
