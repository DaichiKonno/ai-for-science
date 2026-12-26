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
  for (const card of document.querySelectorAll('figure[data-sample]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '依頼文をコピー';
    const status = document.createElement('span');
    status.setAttribute('role','status');
    button.addEventListener('click', async () => {
      const prompt = card.querySelector('blockquote');
      try {
        await navigator.clipboard.writeText(prompt.textContent.trim());
        status.textContent = ' コピーしました';
        if (location.hostname === 'daichikonno.github.io') window.gtag?.('event','sample_copy_'+card.dataset.sample);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(prompt);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = ' 選択した文をコピーしてください';
      }
    });
    card.append(button,status);
  }
})();
