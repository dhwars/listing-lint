/* Listing Lint: pure checking logic, no DOM access and no network access. */
(function (root) {
  'use strict';

  const LIMITS = { titleMax: 140, tagMax: 20, tagCount: 13 };
  const ONCE_ONLY = ['%', ':', '&', '+'];
  /* Character rules from the createDraftListing operation in Etsy's API reference. */
  const TITLE_ALLOWED = /^[\p{L}\p{Nd}\p{P}\p{Sm}\p{Zs}™©®]+$/u;
  const TAG_ALLOWED = /^[\p{L}\p{Nd}\p{Zs}\-'™©®]+$/u;

  const length = (text) => Array.from(text).length;
  const normalize = (text) => text.trim().replace(/\s+/g, ' ').toLowerCase();

  function parseTags(text) {
    return String(text || '')
      .split(/[,\n]/)
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  /* Returns [{ level: 'error' | 'warning', code, data }]. */
  function checkListing(listing) {
    const title = String(listing.title || '').trim();
    const tags = listing.tags || [];
    const issues = [];
    const add = (level, code, data) => issues.push({ level, code, data: data || {} });

    if (!title) {
      add('error', 'title-empty');
    } else {
      const size = length(title);
      if (size > LIMITS.titleMax) {
        add('error', 'title-long', { size, max: LIMITS.titleMax });
      }
      if (!TITLE_ALLOWED.test(title)) add('error', 'title-symbol');
      for (const char of ONCE_ONLY) {
        if (title.split(char).length - 1 > 1) add('error', 'title-char', { char });
      }
    }

    if (tags.length > LIMITS.tagCount) {
      add('error', 'tags-many', { count: tags.length, max: LIMITS.tagCount });
    } else if (tags.length < LIMITS.tagCount) {
      add('warning', 'tags-few', { count: tags.length, max: LIMITS.tagCount });
    }

    const seen = new Set();
    for (const tag of tags) {
      const size = length(tag);
      if (size > LIMITS.tagMax) add('error', 'tag-long', { tag, size, max: LIMITS.tagMax });
      if (!TAG_ALLOWED.test(tag)) add('error', 'tag-char', { tag });
      if (/^['\-]/.test(tag)) add('error', 'tag-start', { tag });
      const key = normalize(tag);
      if (seen.has(key)) add('warning', 'tag-duplicate', { tag });
      seen.add(key);
    }
    return issues;
  }

  /* CSV parser supporting quoted fields, escaped quotes and line breaks in fields. */
  function parseCsv(text) {
    const source = String(text).replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;

    const endField = () => { row.push(field); field = ''; };
    const endRow = () => {
      endField();
      if (row.some((value) => value.trim() !== '')) rows.push(row);
      row = [];
    };

    for (let i = 0; i < source.length; i++) {
      const char = source[i];
      if (quoted) {
        if (char !== '"') field += char;
        else if (source[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else if (char === '"' && field === '') {
        quoted = true;
      } else if (char === ',') {
        endField();
      } else if (char === '\n') {
        endRow();
      } else if (char !== '\r') {
        field += char;
      }
    }
    if (quoted) throw new Error('csv-quote');
    if (field !== '' || row.length) endRow();
    return rows;
  }

  /* Needs TITLE and TAGS columns. Underscores in exported tags stand for spaces. */
  function listingsFromCsv(text) {
    const rows = parseCsv(text);
    const header = (rows.shift() || []).map((name) => name.trim().toUpperCase());
    const titleAt = header.indexOf('TITLE');
    const tagsAt = header.indexOf('TAGS');
    if (titleAt < 0 || tagsAt < 0) throw new Error('csv-columns');
    return rows.map((row) => ({
      title: row[titleAt] || '',
      tags: parseTags((row[tagsAt] || '').replace(/_/g, ' '))
    }));
  }

  root.ListingLint = { LIMITS, parseTags, checkListing, parseCsv, listingsFromCsv };
})(globalThis);
