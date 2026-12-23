(function() {
  var MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function initYearGroups() {
    const yearGroups = {'2024': {9: ['nadaraya-watson-kernel-regression'], 10: ['how-positional-embeddings-work', 'how-dropout-works']}, '2025': {1: ['how-residual-connections-work'], 4: ['how-batchnorm-works-part-2', 'how-batchnorm-works'], 8: ['how-mixture-of-experts-works-part-1']}, '2026': {1: ['how-mixture-of-experts-works-part-2', 'pallas-matmul', 'pallas-softmax'], 2: ['pallas-flash-attn'], 6: ['curse-of-dimensionality'], 10: ['how-gradient-variance-shapes-policy-optimization-rewritten'], 11: ['how-do-we-quantify-information', 'monte-carlo-vs-td-partial-observability', 'law-of-large-numbers-clt'], 12: ['how-efficiently-can-we-represent-information']}}; // {year: {month: [file, ...]}}

    const wrapper = document.querySelector('.sphinxsidebarwrapper');
    if (!wrapper) return;

    const list = wrapper.querySelector('ul');
    if (!list) return;

    const listItems = Array.from(list.children);
    const usedItems = new Set();

    const years = Object.keys(yearGroups).sort(function(a, b) { return parseInt(b) - parseInt(a); });

    const yearSections = {};

    function matchFile(li, groupFiles) {
      const link = li.querySelector('a.reference');
      if (!link) return false;
      const href = link.getAttribute('href') || '';
      // Sphinx renders the current page's toctree entry as href="#"
      const fileName = href === '#'
        ? location.pathname.split('/').pop().replace('.html', '')
        : href.split('/').pop().replace('.html', '');
      return groupFiles.includes(fileName);
    }

    years.forEach(function(year) {
      const header = document.createElement('p');
      header.className = 'caption year-caption';
      header.textContent = year;
      header.setAttribute('data-year', year);

      const section = document.createElement('section');
      section.setAttribute('data-year', year);

      // newest month first within the year
      const months = Object.keys(yearGroups[year]).sort(function(a, b) { return parseInt(b) - parseInt(a); });

      months.forEach(function(month) {
        const monthKey = year + '-' + ('0' + month).slice(-2);
        const monthHeader = document.createElement('p');
        monthHeader.className = 'caption month-caption';
        monthHeader.textContent = MONTH_NAMES[parseInt(month) - 1];
        monthHeader.setAttribute('data-month', monthKey);

        const monthSection = document.createElement('section');
        monthSection.setAttribute('data-month', monthKey);

        const groupFiles = yearGroups[year][month];

        listItems.forEach(function(li) {
          if (usedItems.has(li)) return;
          if (matchFile(li, groupFiles)) {
            monthSection.appendChild(li.cloneNode(true));
            li.style.display = 'none';
            usedItems.add(li);
          }
        });

        if (monthSection.querySelectorAll('li').length > 0) {
          monthHeader.addEventListener('click', function() {
            this.classList.toggle('expanded');
            localStorage.setItem('sidebar_month_' + monthKey, this.classList.contains('expanded'));
          });

          const stored = localStorage.getItem('sidebar_month_' + monthKey);
          if (stored === 'true') {
            monthHeader.classList.add('expanded');
          }

          section.appendChild(monthHeader);
          section.appendChild(monthSection);
        }
      });

      if (section.querySelectorAll('li').length > 0) {
        header.classList.add('expanded');

        header.addEventListener('click', function() {
          this.classList.toggle('expanded');
          localStorage.setItem('sidebar_year_' + year, this.classList.contains('expanded'));
        });

        const stored = localStorage.getItem('sidebar_year_' + year);
        if (stored === 'false') {
          header.classList.remove('expanded');
        }

        yearSections[year] = { header, section };
      }
    });

    const ungroupedItems = [];
    listItems.forEach(function(li) {
      if (!usedItems.has(li)) {
        ungroupedItems.push(li);
      }
    });

    const recentYear = years[years.length - 1];
    if (yearSections[recentYear]) {
      ungroupedItems.forEach(function(li) {
        yearSections[recentYear].section.appendChild(li.cloneNode(true));
        li.style.display = 'none';
      });
    }

    const yearsReverse = years.slice().reverse();
    yearsReverse.forEach(function(year) {
      const item = yearSections[year];
      if (item) {
        list.insertBefore(item.section, list.firstChild);
        list.insertBefore(item.header, list.firstChild);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initYearGroups);
  } else {
    initYearGroups();
  }
})();

(function() {
  var root = document.documentElement;
  var KEY = 'theme';

  function current() {
    return root.getAttribute('data-theme') || '';
  }

  function apply(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      localStorage.setItem(KEY, theme);
    }
    var btn = document.querySelector('button.theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀  Light mode' : '☾  Dark mode';
    }
  }

  function preferred() {
    var stored = localStorage.getItem(KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return 'light'; // light is the default; OS preference is not auto-followed
  }

  apply(preferred(), false);

  function addToggle() {
    var wrapper = document.querySelector('.sphinxsidebarwrapper');
    if (!wrapper || wrapper.querySelector('button.theme-toggle')) return;
    var btn = document.createElement('button');
    btn.className = 'theme-toggle';
    btn.setAttribute('aria-label', 'Toggle dark mode');
    btn.addEventListener('click', function() {
      apply(current() === 'dark' ? 'light' : 'dark', true);
    });
    wrapper.insertBefore(btn, wrapper.firstChild);
    apply(current(), false); // set the initial label
  }

  function markCurrentPage() {
    var here = location.pathname.split('/').pop();
    var links = document.querySelectorAll('.sphinxsidebarwrapper a.reference');
    Array.prototype.forEach.call(links, function(a) {
      var href = (a.getAttribute('href') || '').split('#')[0].split('/').pop();
      // href "#" (or empty after stripping the fragment) means this IS the current page
      if ((href && href === here) || a.getAttribute('href') === '#') {
        a.classList.add('current');
        // expand the current post's month group and year group
        var monthSection = a.closest('section[data-month]');
        if (monthSection) {
          var monthHeader = monthSection.previousElementSibling;
          if (monthHeader && monthHeader.classList.contains('caption')) {
            monthHeader.classList.add('expanded');
          }
        }
        var yearSection = a.closest('section[data-year]');
        if (yearSection) {
          var yearHeader = yearSection.previousElementSibling;
          if (yearHeader && yearHeader.classList.contains('caption')) {
            yearHeader.classList.add('expanded');
          }
        }
      }
    });
  }

  function addSidebarToggle() {
    if (document.querySelector('button.sidebar-toggle')) return;
    var btn = document.createElement('button');
    btn.className = 'sidebar-toggle';
    btn.setAttribute('aria-label', 'Toggle navigation');
    btn.addEventListener('click', function() {
      document.body.classList.toggle('sidebar-open');
    });
    document.body.insertBefore(btn, document.body.firstChild);

    // Close the drawer after navigating to a page from it
    var sidebar = document.querySelector('div.sphinxsidebar');
    if (sidebar) {
      sidebar.addEventListener('click', function(e) {
        if (e.target.closest('a')) document.body.classList.remove('sidebar-open');
      });
    }
  }

  /* ---- Right-hand page outline: built from the page's own headings ---- */
  function initPageOutline() {
    var body = document.querySelector('div.body');
    if (!body) return;

    var headings = Array.prototype.filter.call(
      body.querySelectorAll('h2, h3'),
      function(h) { return targetId(h); }
    );

    // Sphinx HTML5 puts the anchor id on the parent <section>, not the heading
    function targetId(h) {
      if (h.id) return h.id;
      var sec = h.closest('section[id]');
      return sec ? sec.id : null;
    }

    // only pages with a real outline get a panel
    if (headings.length < 3) return;

    var nav = document.createElement('nav');
    nav.className = 'page-outline';
    nav.setAttribute('aria-label', 'On this page');

    var title = document.createElement('p');
    title.className = 'page-outline-title';
    title.textContent = 'On this page';
    nav.appendChild(title);

    var list = document.createElement('ul');
    var items = [];
    Array.prototype.forEach.call(headings, function(h) {
      var level = h.tagName === 'H2' ? 2 : 3;
      var label = h.cloneNode(true);
      Array.prototype.forEach.call(
        label.querySelectorAll('.headerlink, a'),  // drop Sphinx pilcrow anchors
        function(a) { a.remove(); }
      );
      var text = label.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;

      var a = document.createElement('a');
      a.href = '#' + targetId(h);
      a.textContent = text;

      var li = document.createElement('li');
      li.className = 'level-' + level;
      li.appendChild(a);
      list.appendChild(li);
      items.push({ a: a, heading: h });
    });

    if (items.length < 3) return;

    nav.appendChild(list);
    document.body.appendChild(nav);

    // scroll-spy: highlight the section currently in view
    var OFFSET = 120;
    var spy = function() {
      var pos = window.scrollY + OFFSET;
      var current = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].heading.getBoundingClientRect().top + window.scrollY <= pos) {
          current = items[i];
        } else {
          break;
        }
      }
      items.forEach(function(item) {
        item.a.classList.toggle('active', item === current);
      });
    };
    window.addEventListener('scroll', spy, { passive: true });
    window.addEventListener('resize', spy, { passive: true });
    spy();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addToggle);
    document.addEventListener('DOMContentLoaded', markCurrentPage);
    document.addEventListener('DOMContentLoaded', addSidebarToggle);
    document.addEventListener('DOMContentLoaded', initPageOutline);
  } else {
    addToggle();
    markCurrentPage();
    addSidebarToggle();
    initPageOutline();
  }
})();
