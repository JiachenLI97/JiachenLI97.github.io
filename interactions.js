// Keep bookmarks to the former home page CV working.
if (document.body.classList.contains('home')) {
  const openCv = () => {
    if (location.hash === '#cv') location.replace('cv/index.html');
  };
  window.addEventListener('hashchange', openCv);
  openCv();
}
const toggle = document.querySelector('[data-toggle]');
if (toggle) {
  const citation = document.getElementById('citation');
  toggle.addEventListener('click', () => {
    citation.hidden = !citation.hidden;
    toggle.setAttribute('aria-expanded', String(!citation.hidden));
  });
  const copy = citation.querySelector('[data-copy]');
  const label = copy.querySelector('span');
  const code = citation.querySelector('code');
  const zh = document.documentElement.lang === 'zh-CN';
  let timeout;
  copy.addEventListener('click', async () => {
    clearTimeout(timeout);
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = zh ? '已复制' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = zh ? '请按 Ctrl/Cmd+C' : 'Press Ctrl/Cmd+C';
    }
    timeout = setTimeout(() => { label.textContent = zh ? '复制' : 'Copy'; }, 2200);
  });
}

const menu = document.querySelector('.menu');
const bar = document.querySelector('.bar');
const search = document.getElementById('search');
const searchInput = search.querySelector('input');
const results = document.getElementById('results');
const root = document.body.dataset.root;
const collapse = () => menu.setAttribute('aria-expanded','false');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true')));
document.addEventListener('click', e => {
  if (!bar.contains(e.target) || e.target.closest('nav a')) collapse();
});
bar.addEventListener('focusout', e => {if(!bar.contains(e.relatedTarget)) collapse()});
function openSearch(){
  collapse();
  search.showModal();
  searchInput.focus();
  searchInput.select();
}
document.querySelector('.open-search').addEventListener('click', openSearch);
search.querySelector('.cancel').addEventListener('click',()=>search.close());
search.addEventListener('click', event => {
  if(event.target.closest('#results a')) search.close();
  else if (event.target === search) {
    const box=search.getBoundingClientRect();
    if(event.clientY<box.top||event.clientY>box.bottom||event.clientX<box.left||event.clientX>box.right) search.close();
  }
});
document.addEventListener('keydown', e => {
  if(e.ctrlKey || e.altKey || e.metaKey) return;
  if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.focus();
    collapse();
  }
  if (!document.querySelector('dialog[open]') && e.key === '/') {
    e.preventDefault();
    openSearch();
  }
});
searchInput.addEventListener('input',()=>{
  results.replaceChildren();
  const value=searchInput.value.trim().toLowerCase();
  if(!value) return;
  const words=value.split(/\s+/);
  for(const [page,title,body,path] of siteIndex) {
    const content=[page,title,body].join(' ').toLowerCase();
    if(!words.every(term=>content.includes(term)))continue;
    const a=document.createElement('a');
    a.href=root+path;
    const label=document.createElement('small');
    label.textContent=page;
    a.append(label, title);
    results.append(a);
  }
  if(!results.childElementCount){
    const msg=document.createElement('p');
    msg.textContent=document.documentElement.lang==='zh-CN'?'没有匹配的结果':'No results';
    results.append(msg);
  }
});
searchInput.addEventListener('keydown',e=>{
  const first=results.querySelector('a');
  if (first && e.key==='Enter'){e.preventDefault();first.click()}
  if (first && e.key==='ArrowDown'){e.preventDefault();first.focus()}
});
