(() => {
  'use strict';

  // Covers are optional: a title-and-author fallback stays visible underneath.
  document.querySelectorAll('[data-book-cover]').forEach(image => {
    const fallback = () => { image.hidden = true; };
    image.addEventListener('error', fallback, { once: true });
    if (image.complete && image.naturalWidth === 0) fallback();
  });

  const library = document.querySelector('[data-books-page]');
  if (!library) return;

  const cards = Array.from(library.querySelectorAll('[data-book-card]'));
  const form = library.querySelector('[data-book-controls]');
  const search = library.querySelector('#book-search');
  const result = library.querySelector('#book-results');
  const empty = library.querySelector('[data-filter-empty]');
  if (!form || !search) return;

  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
  form.hidden = false;

  function render() {
    const query = normalize(search.value);
    let matches = 0;
    cards.forEach(card => {
      const visible = !query || normalize(card.dataset.search).includes(query);
      card.hidden = !visible;
      if (visible) matches += 1;
    });
    if (empty) empty.hidden = matches !== 0;
    if (result) {
      result.textContent = `${matches} ${matches === 1 ? 'book' : 'books'}${matches !== cards.length ? ` of ${cards.length}` : ''}`;
    }
  }

  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  search.addEventListener('input', render);
  library.querySelectorAll('[data-reset-filters]').forEach(button => {
    button.addEventListener('click', () => {
      search.value = '';
      render();
      search.focus();
    });
  });
})();
