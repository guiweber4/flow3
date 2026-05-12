/* ============================================================
   UTILS.JS — Toast, Modal, DOM Helpers
   FLOW | Scientific Content Platform
   ============================================================ */

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
const Toast = (() => {
  const ICONS = {
    success: 'fa-circle-check',
    error:   'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info:    'fa-circle-info',
    default: 'fa-circle-check',
  };

  function show(message, type = 'default', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="fa-solid ${ICONS[type] || ICONS.default} toast-icon"></i>
      <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-fade-out');
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  return {
    success: (msg, dur) => show(msg, 'success', dur),
    error:   (msg, dur) => show(msg, 'error',   dur),
    warning: (msg, dur) => show(msg, 'warning', dur),
    info:    (msg, dur) => show(msg, 'info',    dur),
    show,
  };
})();

/* ============================================================
   MODAL
   ============================================================ */
const Modal = (() => {
  function open(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Close on overlay click
    el.addEventListener('click', function handler(e) {
      if (e.target === el) {
        close(id);
        el.removeEventListener('click', handler);
      }
    });

    // Close on ESC
    function escHandler(e) {
      if (e.key === 'Escape') {
        close(id);
        document.removeEventListener('keydown', escHandler);
      }
    }
    document.addEventListener('keydown', escHandler);
  }

  function close(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    document.body.style.overflow = '';
  }

  function closeAll() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  return { open, close, closeAll };
})();

/* ============================================================
   DOM HELPERS
   ============================================================ */

/** Create element from HTML string */
function html(strings, ...values) {
  const raw = strings.reduce((acc, str, i) => acc + str + (values[i] !== undefined ? values[i] : ''), '');
  const t = document.createElement('template');
  t.innerHTML = raw.trim();
  return t.content.firstElementChild;
}

/** Safe querySelector with error guard */
function $(selector, context = document) {
  return context.querySelector(selector);
}

/** Safe querySelectorAll → Array */
function $$(selector, context = document) {
  return Array.from(context.querySelectorAll(selector));
}

/** Set innerHTML safely */
function setHTML(selector, content, context = document) {
  const el = $(selector, context);
  if (el) el.innerHTML = content;
}

/** Empty a container */
function clearEl(selector, context = document) {
  const el = $(selector, context);
  if (el) el.innerHTML = '';
}

/** Toggle class */
function toggleClass(selector, cls, force, context = document) {
  const el = $(selector, context);
  if (el) el.classList.toggle(cls, force);
}

/** Set active on one item in a group */
function setActiveItem(items, activeItem, activeClass = 'active') {
  items.forEach(el => el.classList.remove(activeClass));
  if (activeItem) activeItem.classList.add(activeClass);
}

/* ============================================================
   FORM HELPERS
   ============================================================ */

/** Collect form values into an object */
function collectForm(formEl) {
  const data = {};
  formEl.querySelectorAll('[name]').forEach(input => {
    data[input.name] = input.value;
  });
  return data;
}

/** Validate required fields — returns array of error messages */
function validateRequired(obj, fields) {
  return fields
    .filter(f => !obj[f] || !String(obj[f]).trim())
    .map(f => `Campo "${f}" é obrigatório.`);
}

/** Reset a form */
function resetForm(formEl) {
  if (!formEl) return;
  formEl.querySelectorAll('input, textarea, select').forEach(i => (i.value = ''));
}

/* ============================================================
   MISC UTILITIES
   ============================================================ */

/** Generate a short unique id */
function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Deep clone (simple JSON round-trip for plain objects) */
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Debounce */
function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

/** Format number with locale */
function formatNum(n) {
  return Number(n).toLocaleString('pt-BR');
}

/** Pluralize pt-BR  */
function pluralize(n, singular, plural) {
  return `${formatNum(n)} ${n === 1 ? singular : (plural || singular + 's')}`;
}
