const search = document.querySelector('input[type=search]');
const items = [...document.querySelectorAll('#guide li')];
const language = document.querySelector('.language');
const empty = document.querySelector('#empty');
search.parentElement.hidden = false;
function filter() {
  const query = search.value.trim().toLowerCase();
  const number = query.match(/^(?:day|第)?\s*(\d+)\s*关?$/);
  for (const item of items) {
    item.hidden = number ? item.id !== 'day-' + Number(number[1])
      : !(item.textContent + ' ' + item.dataset.other).toLowerCase().includes(query);
  }
  empty.hidden = items.some(item => !item.hidden);
}
function syncSection() {
  const target = document.getElementById(location.hash.slice(1));
  language.hash = target ? location.hash : '';
  if (target?.hidden && items.includes(target)) {
    search.value = '';
    filter();
    target.scrollIntoView();
  }
}
search.addEventListener('input',filter);
window.addEventListener('hashchange',syncSection);
syncSection();
