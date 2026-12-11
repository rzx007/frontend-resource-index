(() => {
  const categoryStyles = [
    ['Agent 参考', '0100101110111110010001110'],
    ['AI 界面组件', '0111010001111111010101110'],
    ['个性组件库', '1000101010001000101010001'],
    ['UI 组件与区块', '1111110101111111010111111'],
    ['动效与微交互', '0010001000111110001000100'],
    ['网页设计灵感', '1111110001101011000111111'],
    ['配色与色卡', '1101111011000001101111011'],
    ['CSS 与背景', '1000101010001000101011111'],
    ['图标素材', '0010001110111110111000100'],
    ['插图素材', '1111110011101011100111111'],
    ['图片与代码配图', '0011000110010000011000110'],
    ['图表与可视化', '0000100001010010101111111'],
  ];

  const byId = (id) => document.getElementById(id);
  const searchForm = byId('search-form');
  const search = byId('query');
  const clear = byId('clear-query');
  const allButton = byId('all');
  const savedButton = byId('saved');
  const collectionNav = byId('collection-nav');
  const categoryNav = byId('category-nav');
  const catalog = byId('catalog');
  const resourceList = byId('resource-list');
  const storageKey = 'frontend-index-saved-v1';
  const normalize = (value) => value.normalize('NFKC').trim().toLowerCase();

  const designCollection = {
    id: 'design',
    name: '前端与设计',
    pattern: '1111110101111111010111111',
    categories: window.resourceCategories.map((category, index) => {
      const [label, pattern] = categoryStyles[index];
      return { ...category, label, pattern };
    }),
  };
  const collections = [...window.importedCollections, designCollection].map((collection) => {
    const categories = collection.categories.map((category, index) => {
      const label = category.label || category.name;
      const items = category.items.map((item) => {
        const url = new URL(item.url);
        const domain = url.hostname.replace(/^www\./, '');
        const searchText = normalize([item.name, item.url, item.description, category.name, label, collection.name].join(' '));
        return { ...item, key: url.href, domain, searchText };
      });
      return { ...category, label, items, number: String(index + 1).padStart(2, '0') };
    });
    const total = categories.reduce((count, category) => count + category.items.length, 0);
    return { ...collection, categories, total, shortcuts: collection.id !== 'design' };
  });
  const categories = collections.flatMap((collection) => collection.categories);
  const resourceCount = collections.reduce((count, collection) => count + collection.total, 0);
  document.querySelectorAll('[data-total-resources]').forEach((node) => { node.textContent = resourceCount; });
  document.querySelectorAll('[data-total-groups]').forEach((node) => { node.textContent = categories.length; });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function loadSaved() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      const knownUrls = new Map(categories.flatMap(({ items }) => items.flatMap(({ url, key }) => [[url, key], [key, key]])));
      if (Array.isArray(stored)) return new Set(stored.map((url) => knownUrls.get(url)).filter(Boolean));
    } catch {
      // Keep favorites usable for the current view if storage is blocked.
    }
    return new Set();
  }

  const favorites = loadSaved();
  let selectedCollection = '';
  let selectedCategory = '';
  let showSaved = false;

  function pixelIcon(pattern) {
    const icon = element('canvas', 'category-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.width = icon.height = 19;
    const ctx = icon.getContext('2d');
    if (!ctx) return icon;
    [...pattern].forEach((bit, i) => {
      ctx.fillStyle = bit === '1' ? (i === 12 ? '#ef4249' : '#d0cdca') : '#373737';
      ctx.fillRect(i % 5 * 4, Math.floor(i / 5) * 4, 3, 3);
    });
    return icon;
  }

  function showResults() {
    catalog.focus({ preventScroll: true });
    catalog.scrollIntoView({ block: 'start' });
  }

  function selectCategory(id) {
    selectedCategory = id;
    showSaved = false;
    render();
    const compactLayout = window.matchMedia('(max-width: 770px)').matches;
    if (id && (compactLayout || catalog.getBoundingClientRect().top > window.innerHeight - 125)) showResults();
  }

  const collectionButtons = new Map();
  for (const collection of collections) {
    const button = element('button', 'collection-button');
    button.type = 'button';
    button.dataset.collection = collection.id;
    button.setAttribute('aria-controls', 'category-nav catalog');
    const caption = element('span', 'collection-label');
    caption.append(element('strong', '', collection.name), element('span', '', `${collection.total} 个入口`));
    button.append(pixelIcon(collection.pattern), caption);
    button.addEventListener('click', () => {
      selectedCollection = selectedCollection === collection.id ? '' : collection.id;
      selectedCategory = '';
      showSaved = false;
      render();
    });
    collectionNav.append(button);
    collectionButtons.set(collection.id, button);
  }

  const categoryButtons = new Map();
  for (const category of categories) {
    const button = element('button', 'category-button');
    button.type = 'button';
    button.setAttribute('aria-label', category.name);
    button.setAttribute('aria-controls', 'catalog');
    const number = element('span', 'category-num', category.number);
    number.setAttribute('aria-hidden', 'true');
    button.append(pixelIcon(category.pattern), element('span', '', category.label), number);
    button.addEventListener('click', () => selectCategory(selectedCategory === category.id ? '' : category.id));
    categoryNav.append(button);
    categoryButtons.set(category.id, button);
  }

  function updateSaveButton(button) {
    const saved = favorites.has(button.dataset.key);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? '取消收藏' : '收藏'} ${button.dataset.name}`);
    button.title = saved ? '取消收藏' : '收藏';
  }

  function updateSavedCount() {
    const count = byId('saved-count');
    count.hidden = favorites.size === 0;
    count.textContent = favorites.size;
  }

  function resourceCard(item, category, shortcuts) {
    const card = element('article', shortcuts ? 'resource-card resource-shortcut' : 'resource-card');
    const link = element('a', 'resource-link');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${item.name}（在新标签页打开）`);

    const preview = element('div', 'preview');
    preview.setAttribute('aria-hidden', 'true');
    preview.append(pixelIcon(category.pattern));
    if (item.image) {
      const img = element('img', 'preview-image');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      img.addEventListener('error', () => img.remove(), { once: true });
      img.src = item.image;
      preview.append(img);
    }

    const info = element('div', 'resource-info');
    info.append(element('span', 'resource-name', item.name));
    if (item.description) info.append(element('p', 'resource-description', item.description));
    info.append(element('span', 'resource-domain', item.domain));
    link.append(preview, info);

    const save = element('button', 'card-save');
    save.type = 'button';
    save.dataset.key = item.key;
    save.dataset.name = item.name;
    const bookmark = element('span', 'bookmark');
    bookmark.setAttribute('aria-hidden', 'true');
    save.append(bookmark);
    updateSaveButton(save);
    save.addEventListener('click', () => {
      if (favorites.has(item.key)) favorites.delete(item.key);
      else favorites.add(item.key);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...favorites]));
      } catch {
        // Favorites remain available for the current view.
      }
      if (showSaved) {
        const oldIndex = [...resourceList.querySelectorAll('.card-save')].indexOf(save);
        render();
        const remaining = resourceList.querySelectorAll('.card-save');
        (remaining[Math.min(oldIndex, remaining.length - 1)] || byId('empty-action')).focus({ preventScroll: true });
      } else {
        for (const button of resourceList.querySelectorAll('.card-save')) {
          if (button.dataset.key === item.key) updateSaveButton(button);
        }
        updateSavedCount();
      }
    });
    card.append(link, save);
    return card;
  }

  function emptyMessage(query) {
    const empty = element('div', 'empty');
    const message = query ? '没有找到相关网站。' : '还没有收藏的网站。';
    const action = element('button', '', query ? '清除搜索' : '查看全部资源');
    action.id = 'empty-action';
    action.type = 'button';
    action.addEventListener('click', () => {
      if (query) {
        search.value = '';
        search.focus();
      } else {
        showSaved = false;
        allButton.focus();
      }
      render();
    });
    empty.append(element('p', '', message), action);
    return empty;
  }

  function render() {
    const query = normalize(search.value);
    const words = query.split(/\s+/).filter(Boolean);
    const groups = document.createDocumentFragment();
    const visibleFavorites = new Set();
    let matchCount = 0;

    clear.hidden = search.value.length === 0;
    allButton.setAttribute('aria-pressed', String(!selectedCollection && !showSaved));
    savedButton.setAttribute('aria-pressed', String(showSaved));
    categoryNav.hidden = !selectedCollection;
    updateSavedCount();
    byId('catalog-title').textContent = showSaved ? '我的收藏' : '资源目录';

    for (const collection of collections) {
      const active = selectedCollection === collection.id;
      collectionButtons.get(collection.id).setAttribute('aria-pressed', String(active));
      const section = element('section', collection.shortcuts ? 'resource-collection shortcut-collection' : 'resource-collection');
      let collectionMatches = 0;

      for (const category of collection.categories) {
        const selected = selectedCategory === category.id;
        const button = categoryButtons.get(category.id);
        button.hidden = !active;
        button.setAttribute('aria-pressed', String(selected));
        if ((selectedCollection && !active) || (selectedCategory && !selected)) continue;

        const entries = category.items.filter(({ key, searchText }) => {
          if (!words.every((word) => searchText.includes(word))) return false;
          if (!showSaved) return true;
          if (!favorites.has(key) || visibleFavorites.has(key)) return false;
          visibleFavorites.add(key);
          return true;
        });
        if (!entries.length) continue;
        collectionMatches += entries.length;
        const group = element('section', 'resource-group');
        const heading = element('h4', 'group-header');
        heading.id = `group-${category.id}`;
        const groupNumber = element('span', 'group-index', category.number);
        groupNumber.setAttribute('aria-hidden', 'true');
        heading.append(groupNumber, document.createTextNode(category.name));
        group.setAttribute('aria-labelledby', heading.id);
        const grid = element('div', 'resource-grid');
        grid.append(...entries.map((item) => resourceCard(item, category, collection.shortcuts)));
        group.append(heading, grid);
        section.append(group);
      }
      if (!collectionMatches) continue;
      matchCount += collectionMatches;
      const heading = element('h3', 'collection-heading');
      heading.id = `collection-${collection.id}`;
      heading.append(document.createTextNode(collection.name), element('span', '', `${collectionMatches} 个入口`));
      section.setAttribute('aria-labelledby', heading.id);
      section.prepend(heading);
      groups.append(section);
    }

    byId('result-count').textContent = `${matchCount} 个入口`;
    if (!matchCount) groups.append(emptyMessage(query));
    resourceList.replaceChildren(groups);
  }

  search.addEventListener('input', () => {
    if (selectedCategory) selectedCategory = '';
    render();
  });
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    showResults();
  });
  clear.addEventListener('click', () => {
    search.value = '';
    render();
    search.focus();
  });
  allButton.addEventListener('click', () => {
    search.value = '';
    selectedCollection = '';
    selectCategory('');
  });
  savedButton.addEventListener('click', () => {
    showSaved = !showSaved;
    selectedCollection = '';
    selectedCategory = '';
    search.value = '';
    render();
    showResults();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.activeElement === search && search.value) clear.click();
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest('input, textarea, select, [contenteditable]')) return;
    event.preventDefault();
    search.focus();
  });

  render();
})();
