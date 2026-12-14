(function () {
  'use strict';

  const { parseTags, checkListing, listingsFromCsv } = globalThis.ListingLint;

  const TEXT = {
    en: {
      intro: 'Find title and tag problems in Etsy listings. Everything runs in your browser; nothing is uploaded.',
      single: 'Check one listing', title: 'Title', tags: 'Tags (separate with commas)', check: 'Check',
      bulk: 'Check a CSV file', csvHelp: 'The file needs TITLE and TAGS columns.', results: 'Results',
      untitled: '(no title)', ok: 'No problems found.', error: 'Error', warning: 'Warning',
      summary: (d) => `${d.total} checked: ${d.errors} with errors, ${d.warnings} with warnings only.`,
      'title-empty': () => 'The title is empty.',
      'title-long': (d) => `The title has ${d.size} characters; the limit is ${d.max}.`,
      'title-symbol': () => 'The title contains a character that is not allowed, such as an emoji.',
      'title-char': (d) => `"${d.char}" can be used only once in a title.`,
      'tags-many': (d) => `There are ${d.count} tags; the limit is ${d.max}.`,
      'tags-few': (d) => `${d.count} of ${d.max} tags are used.`,
      'tag-long': (d) => `Tag "${d.tag}" has ${d.size} characters; the limit is ${d.max}.`,
      'tag-char': (d) => `Tag "${d.tag}" contains a character that is not allowed.`,
      'tag-start': (d) => `Tag "${d.tag}" cannot start with an apostrophe or a hyphen.`,
      'tag-duplicate': (d) => `Tag "${d.tag}" is repeated.`,
      'csv-columns': 'TITLE and TAGS columns were not found in this file.',
      'csv-quote': 'This CSV file has an unclosed quotation mark.',
      'csv-read': 'This file could not be read.'
    },
    tr: {
      intro: 'Etsy ilanlarındaki başlık ve etiket sorunlarını bulur. Her şey tarayıcında çalışır, hiçbir veri yüklenmez.',
      single: 'Tek ilan kontrol et', title: 'Başlık', tags: 'Etiketler (virgülle ayır)', check: 'Kontrol et',
      bulk: 'CSV dosyası kontrol et', csvHelp: 'Dosyada TITLE ve TAGS sütunları olmalı.', results: 'Sonuçlar',
      untitled: '(başlık yok)', ok: 'Sorun bulunmadı.', error: 'Hata', warning: 'Uyarı',
      summary: (d) => `${d.total} ilan kontrol edildi: ${d.errors} hatalı, ${d.warnings} yalnızca uyarılı.`,
      'title-empty': () => 'Başlık boş.',
      'title-long': (d) => `Başlık ${d.size} karakter, sınır ${d.max}.`,
      'title-symbol': () => 'Başlıkta izin verilmeyen bir karakter var (örneğin emoji).',
      'title-char': (d) => `"${d.char}" başlıkta yalnızca bir kez kullanılabilir.`,
      'tags-many': (d) => `${d.count} etiket var, sınır ${d.max}.`,
      'tags-few': (d) => `${d.max} etiketten ${d.count} tanesi kullanılmış.`,
      'tag-long': (d) => `"${d.tag}" etiketi ${d.size} karakter, sınır ${d.max}.`,
      'tag-char': (d) => `"${d.tag}" etiketinde izin verilmeyen bir karakter var.`,
      'tag-start': (d) => `"${d.tag}" etiketi kesme işareti veya tireyle başlayamaz.`,
      'tag-duplicate': (d) => `"${d.tag}" etiketi tekrarlanmış.`,
      'csv-columns': 'Bu dosyada TITLE ve TAGS sütunları bulunamadı.',
      'csv-quote': 'Bu CSV dosyasında kapanmamış bir tırnak işareti var.',
      'csv-read': 'Bu dosya okunamadı.'
    }
  };

  const $ = (id) => document.getElementById(id);
  let language = (navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  let listings = null;
  let failure = null;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function render() {
    const text = TEXT[language];
    document.documentElement.lang = language;
    $('language').value = language;
    document.querySelectorAll('[data-text]').forEach((node) => {
      node.textContent = text[node.dataset.text];
    });

    const list = $('list');
    list.replaceChildren();
    $('results').hidden = !listings && !failure;
    $('summary').textContent = failure ? text[failure] : '';
    if (failure || !listings) return;

    let errors = 0;
    let warnings = 0;
    for (const listing of listings) {
      const issues = checkListing(listing);
      if (issues.some((issue) => issue.level === 'error')) errors++;
      else if (issues.length) warnings++;

      const card = element('article', '');
      card.append(element('h3', listing.title.trim() || text.untitled));
      if (!issues.length) card.append(element('p', text.ok, 'ok'));
      else {
        const items = element('ul', '');
        for (const issue of issues) {
          const message = `${text[issue.level]}: ${text[issue.code](issue.data)}`;
          items.append(element('li', message, issue.level));
        }
        card.append(items);
      }
      list.append(card);
    }
    $('summary').textContent = text.summary({ total: listings.length, errors, warnings });
  }

  $('language').addEventListener('change', (event) => {
    language = event.target.value;
    render();
  });

  $('single').addEventListener('submit', (event) => {
    event.preventDefault();
    failure = null;
    listings = [{ title: $('title').value, tags: parseTags($('tags').value) }];
    render();
  });

  $('csv').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    listings = null;
    failure = null;
    try {
      listings = listingsFromCsv(await file.text());
    } catch (error) {
      failure = TEXT.en[error.message] ? error.message : 'csv-read';
    }
    event.target.value = '';
    render();
  });

  render();
})();
