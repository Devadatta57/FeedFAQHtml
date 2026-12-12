/* =====================================================================
   Feed Help Center — vanilla JS
   A faithful, framework-free port of the React app's behaviour:
   live (debounced) search, Enter/button submit, popular-term chips,
   topic filtering, the open-answer accordion and keyword highlighting.
   No build step, no modules — safe to open straight from the file system.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- */
  /* Data (ported from src/features/help-center/data)                 */
  /* ---------------------------------------------------------------- */
  var CATEGORIES = [
    {
      id: 'registration',
      title: 'Registration',
      description: 'Create your Feed account and get started easily.',
      icon: 'userPlus',
      keywords: ['sign up', 'signup', 'account', 'otp', 'login', 'register'],
    },
    {
      id: 'marketplace',
      title: 'Marketplace',
      description: 'Explore products and list your products for sale.',
      icon: 'store',
      keywords: ['sell', 'buy', 'listing', 'products'],
    },
    {
      id: 'book-services',
      title: 'Book Services',
      description: 'Book machinery, transportation and other services.',
      icon: 'calendarCheck',
      keywords: ['booking', 'machinery', 'logistics', 'transport', 'equipment', 'hire'],
    },
    {
      id: 'export',
      title: 'Export',
      description: 'Explore export opportunities and manage your exports.',
      icon: 'globe',
      keywords: ['exporter', 'exporting', 'overseas', 'international', 'shipping', 'documents'],
    },
    {
      id: 'schemes',
      title: 'Schemes',
      description: 'Discover central and state government schemes.',
      icon: 'landmark',
      keywords: ['government', 'scheme', 'subsidy', 'eligibility', 'apply'],
    },
  ];

  var FAQS = [
    {
      id: 'register-on-feed',
      categoryId: 'registration',
      question: 'How do I register on Feed?',
      answer:
        'To register on Feed, open the Feed website and click on the Registration or Sign Up option. Enter your required details, such as your name, mobile number and email address. Select your user type, complete the registration process and verify your details using the OTP if requested. Once registration is successful, you can log in and access your Feed account.',
    },
    {
      id: 'list-products-for-sale',
      categoryId: 'marketplace',
      question: 'How can I list my products for sale in the marketplace?',
      answer:
        "First, log in to your Feed account and navigate to the Marketplace section. Select the option to add or list a product. Enter product information such as product name, category, quantity, price and description. Upload clear product images and provide the required details. Review your information and submit the listing. Your product can then be displayed in the marketplace according to the platform's listing and approval process.",
    },
    {
      id: 'book-services',
      categoryId: 'book-services',
      question: 'How do I book machinery, transport or other services?',
      answer:
        'Log in to your Feed account and open the Book Services section. Browse the available machinery, transportation and other services. Choose the service you need, check its details, availability and pricing, and submit your booking request with the required information. Follow the booking confirmation process to complete your request.',
    },
    {
      id: 'export-products',
      categoryId: 'export',
      question: 'How can I export my products through Feed?',
      answer:
        'Log in to your Feed account and open the Export section. Complete your exporter profile with the required business details and documents. Select the products you want to export and enter information such as product name, quantity, quality and destination country. Review the export requirements shown for your product and submit your details. You can follow the progress of your export requests from the Export section.',
    },
    {
      id: 'apply-schemes',
      categoryId: 'schemes',
      question: 'How to apply for central and state government schemes?',
      answer:
        'Open the Schemes section on Feed. Browse the available central and state government schemes. Select a scheme to understand its eligibility requirements, benefits, documents required and application procedure. If you meet the eligibility criteria, follow the official application instructions and submit the required documents through the appropriate government portal or application channel.',
    },
  ];

  var POPULAR_SEARCHES = ['Registration', 'Book services', 'Export', 'Schemes'];

  var CATEGORY_TITLES = {};
  CATEGORIES.forEach(function (c) {
    CATEGORY_TITLES[c.id] = c.title;
  });

  /* ---------------------------------------------------------------- */
  /* Icons (ported from src/components/ui/Icon)                       */
  /* ---------------------------------------------------------------- */
  var ICON_PATHS = {
    userPlus:
      '<circle cx="10" cy="8" r="4"/><path d="M3 21v-1.5a7 7 0 0 1 12.2-4.7"/><path d="M19 14v6M16 17h6"/>',
    store:
      '<path d="M3 10h18l-2-6H5l-2 6z"/><path d="M4 10v10h16V10"/><path d="M9 20v-6h6v6"/><path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
    calendarCheck:
      '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15.5l2 2 4-4"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    landmark:
      '<path d="M3 9.5L12 4l9 5.5H3z"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 21h18"/>',
    layers:
      '<path d="M12 3L3 7l9 4 9-4-9-4z"/><path d="M5 9v7l7 4 7-4V9"/><path d="M12 11v9"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    searchOff:
      '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  };

  function icon(name, size, strokeWidth) {
    var paths = ICON_PATHS[name];
    if (!paths) return '';
    size = size || 24;
    strokeWidth = strokeWidth || 1.8;
    return (
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      strokeWidth +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      paths +
      '</svg>'
    );
  }

  /* ---------------------------------------------------------------- */
  /* Search utilities (ported from utils/search.js)                   */
  /* ---------------------------------------------------------------- */
  var DIACRITICS = /[̀-ͯ]/g;
  var EDGE_PUNCTUATION = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

  function normalize(text) {
    if (text == null) text = '';
    return String(text)
      .normalize('NFD')
      .replace(DIACRITICS, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isBlank(value) {
    return !value || value.trim() === '';
  }

  function tokenize(query) {
    var normalized = normalize(query);
    if (!normalized) return [];
    var seen = {};
    var tokens = [];
    normalized.split(' ').forEach(function (raw) {
      var token = raw.replace(EDGE_PUNCTUATION, '');
      if (token && !Object.prototype.hasOwnProperty.call(seen, token)) {
        seen[token] = true;
        tokens.push(token);
      }
    });
    return tokens;
  }

  function matchesAllTokens(text, tokens) {
    if (tokens.length === 0) return true;
    var haystack = normalize(text);
    return tokens.every(function (token) {
      return haystack.indexOf(token) !== -1;
    });
  }

  function categoryText(category) {
    return [category.title, category.description]
      .concat(category.keywords || [])
      .join(' ');
  }

  function faqText(faq, category) {
    return [faq.question, faq.answer, category ? category.title : ''].join(' ');
  }

  function filterHelpContent(query, categoryId) {
    var tokens = tokenize(query);
    var hasQuery = tokens.length > 0;
    var categoryById = {};
    CATEGORIES.forEach(function (c) {
      categoryById[c.id] = c;
    });
    var activeCategory = categoryId ? categoryById[categoryId] || null : null;

    var faqsMatchingQuery = FAQS.filter(function (faq) {
      return matchesAllTokens(faqText(faq, categoryById[faq.categoryId]), tokens);
    });

    var visibleFaqs = activeCategory
      ? faqsMatchingQuery.filter(function (faq) {
          return faq.categoryId === activeCategory.id;
        })
      : faqsMatchingQuery;

    var visibleCategories = CATEGORIES.map(function (category) {
      var faqCount = FAQS.filter(function (faq) {
        return faq.categoryId === category.id;
      }).length;
      var matchCount = faqsMatchingQuery.filter(function (faq) {
        return faq.categoryId === category.id;
      }).length;
      return Object.assign({}, category, { faqCount: faqCount, matchCount: matchCount });
    }).filter(function (category) {
      return (
        !hasQuery ||
        category.matchCount > 0 ||
        matchesAllTokens(categoryText(category), tokens)
      );
    });

    return {
      tokens: tokens,
      hasQuery: hasQuery,
      hasActiveFilter: hasQuery || Boolean(activeCategory),
      activeCategory: activeCategory,
      categories: visibleCategories,
      faqs: visibleFaqs,
    };
  }

  function pluralize(count, singular, plural) {
    plural = plural || singular + 's';
    return count + ' ' + (count === 1 ? singular : plural);
  }

  /* ---------------------------------------------------------------- */
  /* Rendering helpers                                                */
  /* ---------------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /** Returns HTML with every search term wrapped in <mark>, rest escaped. */
  function highlight(text, tokens) {
    if (!tokens || !tokens.length) return escapeHtml(text);
    var alternation = tokens
      .slice()
      .sort(function (a, b) {
        return b.length - a.length;
      })
      .map(escapeRegExp)
      .join('|');
    var pattern = new RegExp('(' + alternation + ')', 'gi');
    return text
      .split(pattern)
      .map(function (part, index) {
        if (index % 2 === 1) return '<mark>' + escapeHtml(part) + '</mark>';
        return escapeHtml(part);
      })
      .join('');
  }

  var prefersReducedMotion = function () {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  };

  function scrollToElement(element) {
    if (!element) return;
    element.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  /* ---------------------------------------------------------------- */
  /* Application state                                                */
  /* ---------------------------------------------------------------- */
  var state = {
    inputValue: '',
    query: '',
    categoryId: null,
    openFaqId: null,
  };

  var DEBOUNCE_MS = 200;
  var debounceTimer = null;

  function cancelPending() {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  /**
   * Re-evaluates which answer is open after the filters change, mirroring the
   * reducer's withFilters(): close an answer no longer visible; auto-open when
   * an active filter narrows the list to a single question.
   */
  function applyFilters(query, categoryId) {
    var results = filterHelpContent(query, categoryId);
    var openFaqId = results.faqs.some(function (faq) {
      return faq.id === state.openFaqId;
    })
      ? state.openFaqId
      : null;
    if (results.hasActiveFilter && results.faqs.length === 1) {
      openFaqId = results.faqs[0].id;
    }
    state.query = query;
    state.categoryId = categoryId;
    state.openFaqId = openFaqId;
    return results;
  }

  /* ---------------------------------------------------------------- */
  /* DOM references                                                   */
  /* ---------------------------------------------------------------- */
  var dom = {};

  function cacheDom() {
    dom.input = document.getElementById('help-search');
    dom.clear = document.querySelector('.search__clear');
    dom.suggestions = document.querySelector('.search__suggestions');
    dom.chips = document.querySelector('.search__chips');
    dom.status = document.querySelector('.search__status');
    dom.grid = document.querySelector('.topics__grid');
    dom.noMatch = document.querySelector('.topics__no-match');
    dom.topicsSubtitle = document.querySelector('.topics__subtitle');
    dom.faqSection = document.getElementById('faqs');
    dom.faqTitle = document.getElementById('faqs-title');
    dom.faqSummary = document.querySelector('.faqs__summary');
    dom.filterChip = document.querySelector('.faqs__filter-chip');
    dom.faqList = document.querySelector('.faqs__list');
    dom.empty = document.querySelector('.empty');
    dom.factCount = document.querySelector('.hero__fact-text strong');
  }

  /* ---------------------------------------------------------------- */
  /* Renderers                                                        */
  /* ---------------------------------------------------------------- */
  function renderSuggestions() {
    dom.chips.innerHTML = POPULAR_SEARCHES.map(function (term) {
      return (
        '<li><button type="button" class="search__chip" data-term="' +
        escapeHtml(term) +
        '">' +
        escapeHtml(term) +
        '</button></li>'
      );
    }).join('');
  }

  function renderStatus(results) {
    var hasQuery = results.hasQuery;
    if (!hasQuery) {
      dom.suggestions.hidden = false;
      dom.status.hidden = true;
      dom.status.innerHTML = '';
      return;
    }
    dom.suggestions.hidden = true;
    dom.status.hidden = false;

    var count = results.faqs.length;
    var topicTitle = results.activeCategory ? results.activeCategory.title : '';
    var scope = topicTitle ? ' in ' + topicTitle : '';
    var query = state.query.trim();

    if (count === 0) {
      dom.status.className = 'search__status search__status--empty';
      dom.status.innerHTML =
        'No answers found for “' +
        escapeHtml(query) +
        '”' +
        escapeHtml(scope) +
        '. Try a different keyword.';
      return;
    }

    dom.status.className = 'search__status';
    dom.status.innerHTML =
      '<span><strong>' +
      escapeHtml(pluralize(count, 'answer')) +
      '</strong> found for “' +
      escapeHtml(query) +
      '”' +
      escapeHtml(scope) +
      '</span>' +
      '<button type="button" class="search__status-link" data-action="view-results">' +
      'View results' +
      icon('arrowDown', 14, 2.4) +
      '</button>';
  }

  function renderTopics(results) {
    var hasQuery = results.hasQuery;
    var query = state.query.trim();

    dom.topicsSubtitle.textContent = hasQuery
      ? 'Topics related to “' + query + '”.'
      : 'Choose a topic to see the questions people ask most. Pick it again to see everything.';

    if (results.categories.length === 0) {
      dom.grid.hidden = true;
      dom.grid.innerHTML = '';
      dom.noMatch.hidden = false;
      dom.noMatch.textContent =
        'No topics match “' +
        query +
        '”. Try another keyword or clear the search.';
      return;
    }

    dom.noMatch.hidden = true;
    dom.grid.hidden = false;
    dom.grid.innerHTML = results.categories
      .map(function (category) {
        var isActive = category.id === state.categoryId;
        var meta = isActive
          ? 'Showing answers'
          : hasQuery
            ? pluralize(category.matchCount, 'match', 'matches')
            : pluralize(category.faqCount, 'question');
        return (
          '<li class="topics__cell">' +
          '<button type="button" class="card' +
          (isActive ? ' card--active' : '') +
          '" data-topic="' +
          category.id +
          '" aria-pressed="' +
          isActive +
          '" data-action="select-topic">' +
          '<span class="card__icon">' +
          icon(category.icon, 24, 1.8) +
          '</span>' +
          '<span class="card__body">' +
          '<span class="card__title">' +
          highlight(category.title, results.tokens) +
          '</span>' +
          '<span class="card__description">' +
          highlight(category.description, results.tokens) +
          '</span>' +
          '</span>' +
          '<span class="card__foot">' +
          '<span class="card__meta">' +
          escapeHtml(meta) +
          '</span>' +
          '<span class="card__go" aria-hidden="true">' +
          icon(isActive ? 'check' : 'arrowRight', 16, 2.3) +
          '</span>' +
          '</span>' +
          '</button>' +
          '</li>'
        );
      })
      .join('');
  }

  function describeResults(results) {
    var count = results.faqs.length;
    var query = state.query.trim();
    var activeCategory = results.activeCategory;
    var scope = activeCategory ? ' in ' + activeCategory.title : '';
    if (results.hasQuery) {
      return pluralize(count, 'result') + ' for “' + query + '”' + scope;
    }
    if (activeCategory) return pluralize(count, 'question') + ' in this topic';
    return 'Quick answers to the questions we hear most often.';
  }

  function renderFaqs(results) {
    var activeCategory = results.activeCategory;
    var query = state.query.trim();

    dom.faqTitle.textContent = results.hasQuery
      ? 'Search results'
      : activeCategory
        ? activeCategory.title
        : 'Popular questions';

    dom.faqSummary.textContent = describeResults(results);

    // Topic filter chip
    if (activeCategory) {
      dom.filterChip.hidden = false;
      dom.filterChip.setAttribute(
        'aria-label',
        'Remove topic filter: ' + activeCategory.title,
      );
      dom.filterChip.innerHTML =
        icon('tag', 14, 2) +
        escapeHtml(activeCategory.title) +
        '<span class="faqs__filter-close">' +
        icon('close', 12, 2.6) +
        '</span>';
    } else {
      dom.filterChip.hidden = true;
      dom.filterChip.innerHTML = '';
    }

    if (results.faqs.length > 0) {
      dom.empty.hidden = true;
      dom.empty.innerHTML = '';
      dom.faqList.hidden = false;
      dom.faqList.innerHTML = results.faqs
        .map(function (faq) {
          var isOpen = faq.id === state.openFaqId;
          var questionId = 'faq-question-' + faq.id;
          var answerId = 'faq-answer-' + faq.id;
          var topicTitle = CATEGORY_TITLES[faq.categoryId];
          return (
            '<li class="faq' +
            (isOpen ? ' faq--open' : '') +
            '" data-faq="' +
            faq.id +
            '">' +
            '<h3 class="faq__heading">' +
            '<button type="button" id="' +
            questionId +
            '" class="faq__trigger" aria-expanded="' +
            isOpen +
            '" aria-controls="' +
            answerId +
            '" data-action="toggle-faq">' +
            '<span class="faq__question">' +
            highlight(faq.question, results.tokens) +
            '</span>' +
            '<span class="faq__toggle" aria-hidden="true">' +
            '<span class="faq__bar"></span>' +
            '<span class="faq__bar faq__bar--vertical"></span>' +
            '</span>' +
            '</button>' +
            '</h3>' +
            '<div id="' +
            answerId +
            '" role="region" aria-labelledby="' +
            questionId +
            '" class="faq__panel"' +
            (isOpen ? '' : ' inert') +
            '>' +
            '<div class="faq__panel-inner">' +
            '<div class="faq__body">' +
            '<p class="faq__answer">' +
            highlight(faq.answer, results.tokens) +
            '</p>' +
            (topicTitle
              ? '<p class="faq__topic">' +
                icon('tag', 13, 2) +
                escapeHtml(topicTitle) +
                '</p>'
              : '') +
            '</div>' +
            '</div>' +
            '</div>' +
            '</li>'
          );
        })
        .join('');
    } else {
      dom.faqList.hidden = true;
      dom.faqList.innerHTML = '';
      dom.empty.hidden = false;
      var description =
        'We couldn’t find anything matching “' +
        query +
        '”' +
        (activeCategory ? ' in ' + activeCategory.title : '') +
        '. Check the spelling or try a broader keyword.';
      var actions = '';
      if (results.hasQuery) {
        actions +=
          '<button type="button" class="button button--primary" data-action="clear-search">Clear search</button>';
      }
      if (activeCategory) {
        actions +=
          '<button type="button" class="button button--secondary" data-action="clear-category">Search all topics</button>';
      }
      dom.empty.innerHTML =
        '<span class="empty__art">' +
        icon('searchOff', 30) +
        '</span>' +
        '<h3 class="empty__title">No answers found</h3>' +
        '<p class="empty__description">' +
        escapeHtml(description) +
        '</p>' +
        '<div class="empty__actions">' +
        actions +
        '</div>';
    }
  }

  /** Single render pass from the current state. */
  function render() {
    var results = filterHelpContent(state.query, state.categoryId);
    dom.clear.hidden = state.inputValue.length === 0;
    renderStatus(results);
    renderTopics(results);
    renderFaqs(results);
  }

  function showResults() {
    requestAnimationFrame(function () {
      scrollToElement(dom.faqSection);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Actions                                                          */
  /* ---------------------------------------------------------------- */
  function changeInput(value) {
    cancelPending();
    state.inputValue = value;
    if (isBlank(value)) {
      applyFilters('', state.categoryId);
      state.openFaqId = null;
      render();
    } else {
      dom.clear.hidden = false;
      debounceTimer = setTimeout(function () {
        applyFilters(value, state.categoryId);
        render();
      }, DEBOUNCE_MS);
    }
  }

  function submitSearch() {
    cancelPending();
    applyFilters(state.inputValue, state.categoryId);
    render();
    if (!isBlank(state.inputValue)) showResults();
  }

  function clearSearch() {
    cancelPending();
    state.inputValue = '';
    applyFilters('', state.categoryId);
    state.openFaqId = null;
    if (dom.input) dom.input.value = '';
    render();
  }

  function applySuggestion(value) {
    cancelPending();
    state.inputValue = value;
    if (dom.input) dom.input.value = value;
    applyFilters(value, state.categoryId);
    render();
    showResults();
  }

  function toggleCategory(id) {
    cancelPending();
    var isSelecting = state.categoryId !== id;
    if (state.categoryId === id) {
      applyFilters(state.query, null);
    } else {
      // Picking a topic clears the text search.
      state.inputValue = '';
      if (dom.input) dom.input.value = '';
      applyFilters('', id);
    }
    render();
    if (isSelecting) showResults();
  }

  function clearCategory() {
    applyFilters(state.query, null);
    render();
  }

  function toggleFaq(id) {
    state.openFaqId = state.openFaqId === id ? null : id;
    render();
  }

  /* ---------------------------------------------------------------- */
  /* Event wiring                                                     */
  /* ---------------------------------------------------------------- */
  function bindEvents() {
    var form = document.querySelector('.search');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      submitSearch();
    });

    dom.input.addEventListener('input', function (event) {
      changeInput(event.target.value);
    });

    dom.input.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (dom.input.value.length > 0) {
        event.preventDefault();
        clearSearch();
      } else {
        dom.input.blur();
      }
    });

    dom.clear.addEventListener('click', function () {
      clearSearch();
      dom.input.focus();
    });

    // "/" focuses the search box, unless typing in a field.
    window.addEventListener('keydown', function (event) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      var el = event.target;
      var typing =
        el &&
        (el.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].indexOf(el.tagName) !== -1);
      if (typing) return;
      event.preventDefault();
      dom.input.focus();
    });

    // Event delegation for the dynamic regions.
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-action]');
      if (!trigger) return;
      var action = trigger.getAttribute('data-action');

      if (action === 'view-results') {
        showResults();
      } else if (action === 'select-topic') {
        toggleCategory(trigger.getAttribute('data-topic'));
      } else if (action === 'toggle-faq') {
        var li = trigger.closest('[data-faq]');
        if (li) toggleFaq(li.getAttribute('data-faq'));
      } else if (action === 'clear-search') {
        clearSearch();
      } else if (action === 'clear-category') {
        clearCategory();
      }
    });

    dom.chips.addEventListener('click', function (event) {
      var chip = event.target.closest('.search__chip');
      if (!chip) return;
      applySuggestion(chip.getAttribute('data-term'));
    });

    dom.filterChip.addEventListener('click', function () {
      clearCategory();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Init                                                             */
  /* ---------------------------------------------------------------- */
  function init() {
    cacheDom();
    if (dom.factCount) {
      dom.factCount.textContent = CATEGORIES.length + ' help topics';
    }
    renderSuggestions();
    bindEvents();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
