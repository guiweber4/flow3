/* ============================================================
   ROUTER.JS — View Navigation & Sidebar Rendering
   FLOW | Scientific Content Platform
   ============================================================ */

/* ============================================================
   VIEW NAVIGATION
   ============================================================ */
const Router = (() => {
  const registeredViews = new Set();

  function register(viewId) {
    registeredViews.add(viewId);
  }

  function navigate(viewId, opts = {}) {
    // Hide all views
    document.querySelectorAll('.view').forEach(v => {
      v.classList.remove('active');
    });

    // Show target view
    const target = document.getElementById(`view-${viewId}`);
    if (!target) {
      console.warn(`View "view-${viewId}" not found.`);
      return;
    }
    target.classList.add('active');

    // Update state
    AppState.setView(viewId);

    // Update sidebar
    Sidebar.render(viewId, opts);

    // Update breadcrumb
    Breadcrumb.render(viewId, opts);

    // Call view-specific lifecycle hook
    if (typeof ViewHooks[viewId] === 'function') {
      ViewHooks[viewId](opts);
    }
  }

  return { navigate, register };
})();

/* ============================================================
   VIEW LIFECYCLE HOOKS
   (each module registers its own mount function here)
   ============================================================ */
const ViewHooks = {};

/* ============================================================
   BREADCRUMB
   ============================================================ */
const Breadcrumb = (() => {
  const CRUMB_MAP = {
    dashboard: [{ label: 'FLOW' }, { label: 'Dashboard', active: true }],
    science:   [{ label: 'FLOW' }, { label: 'Dashboard', view: 'dashboard' }, { label: 'Ciência', active: true }],
    builder:   [{ label: 'FLOW' }, { label: 'Dashboard', view: 'dashboard' }, { label: 'Builder', active: true }],
    studio:    [{ label: 'FLOW' }, { label: 'Dashboard', view: 'dashboard' }, { label: 'Studio', active: true }],
    review:    [{ label: 'FLOW' }, { label: 'Dashboard', view: 'dashboard' }, { label: 'Validação', active: true }],
  };

  function render(viewId, opts = {}) {
    const el = document.getElementById('nav-breadcrumb');
    if (!el) return;

    let crumbs = CRUMB_MAP[viewId] || [{ label: 'FLOW' }, { label: viewId, active: true }];

    // Inject project name if inside a project
    if (AppState.currentProject && viewId !== 'dashboard') {
      const proj = AppState.currentProject;
      crumbs = [
        { label: 'Dashboard', view: 'dashboard' },
        { label: proj.name, active: false },
        { label: CRUMB_MAP[viewId]?.[CRUMB_MAP[viewId].length - 1]?.label || viewId, active: true },
      ];
    }

    el.innerHTML = crumbs.map((c, i) => {
      const sep = i < crumbs.length - 1 ? `<span class="crumb-sep">/</span>` : '';
      if (c.view) {
        return `<span class="crumb" style="cursor:pointer; opacity:0.7;" onclick="Router.navigate('${c.view}')">${c.label}</span>${sep}`;
      }
      if (c.active) {
        return `<span class="crumb-active">${c.label}</span>${sep}`;
      }
      return `<span class="crumb">${c.label}</span>${sep}`;
    }).join('');
  }

  return { render };
})();

/* ============================================================
   SIDEBAR
   ============================================================ */
const Sidebar = (() => {
  /* Sidebar config per view context */
  function getDashboardNav() {
    return {
      sections: [
        {
          items: [
            { label: 'Dashboard',    icon: 'fa-gauge',         view: 'dashboard', active: AppState.view === 'dashboard' },
          ]
        }
      ],
      footer: null,
    };
  }

  function getProjectNav(project) {
    if (!project) return getDashboardNav();

    const stageOrder = STAGE_ORDER;
    const currentIdx = stageOrder.indexOf(project.stage);

    const navItems = [
      { label: 'Ciência',    icon: 'fa-microscope',    view: 'science',  stage: 'ciencia',   order: 1 },
      { label: 'Builder',    icon: 'fa-sitemap',       view: 'builder',  stage: 'builder',   order: 2 },
      { label: 'Studio',     icon: 'fa-paintbrush',    view: 'studio',   stage: 'studio',    order: 3 },
      { label: 'Validação',  icon: 'fa-check-double',  view: 'review',   stage: 'review',    order: 4 },
    ];

    return {
      projectInfo: {
        name: project.name,
        product: project.product,
        stage: STAGES[project.stage]?.label || project.stage,
      },
      sections: [
        {
          label: 'PROJETO',
          items: [
            { label: 'Dashboard', icon: 'fa-arrow-left', view: 'dashboard', active: false, isBack: true },
          ]
        },
        {
          label: 'ETAPAS',
          items: navItems.map(item => ({
            ...item,
            active:   AppState.view === item.view,
            done:     stageOrder.indexOf(item.stage) < currentIdx,
            locked:   stageOrder.indexOf(item.stage) > currentIdx + 1,
            badge:    item.view === 'science' && project.claimsApproved > 0 ? project.claimsApproved : null,
          }))
        }
      ],
    };
  }

  function render(viewId) {
    const el = document.getElementById('sidebar-content');
    if (!el) return;

    const isDashboard = viewId === 'dashboard';
    const project = AppState.currentProject;
    const config  = isDashboard ? getDashboardNav() : getProjectNav(project);

    let html = '';

    // Project info banner (when inside a project)
    if (config.projectInfo) {
      html += `
        <div class="sidebar-project-info">
          <div class="proj-name">${config.projectInfo.name}</div>
          <div class="proj-stage">${config.projectInfo.product} · ${config.projectInfo.stage}</div>
        </div>`;
    }

    // Navigation sections
    config.sections.forEach(section => {
      html += `<div class="sidebar-section">`;
      if (section.label) {
        html += `<div class="sidebar-label">${section.label}</div>`;
      }
      section.items.forEach(item => {
        const activeClass = item.active ? 'active' : '';
        const doneIcon    = item.done   ? `<i class="fa-solid fa-check" style="color:#4ADE80; font-size:10px; margin-left:auto;"></i>` : '';
        const lockIcon    = item.locked ? `<i class="fa-solid fa-lock" style="font-size:10px; margin-left:auto; opacity:0.4;"></i>` : '';
        const badge       = item.badge  ? `<span class="nav-badge">${item.badge}</span>` : '';
        const click       = item.locked
          ? `onclick="Toast.warning('Complete a etapa anterior primeiro.')"`
          : `onclick="openProject('${AppState.currentProjectId}', '${item.view}')"`;

        if (item.isBack) {
          html += `
            <div class="nav-item" onclick="Router.navigate('dashboard')" style="opacity:0.7;">
              <i class="fa-solid ${item.icon} nav-icon"></i>
              <span>${item.label}</span>
            </div>`;
        } else if (isDashboard) {
          html += `
            <div class="nav-item ${activeClass}" onclick="Router.navigate('${item.view}')">
              <i class="fa-solid ${item.icon} nav-icon"></i>
              <span>${item.label}</span>
              ${badge}
            </div>`;
        } else {
          html += `
            <div class="nav-item ${activeClass}" ${click}>
              <i class="fa-solid ${item.icon} nav-icon"></i>
              <span>${item.label}</span>
              ${badge}${doneIcon}${lockIcon}
            </div>`;
        }
      });
      html += `</div>`;
    });

    // Footer
    html += `
      <div class="sidebar-footer">
        <div class="nav-item" onclick="Toast.info('Configurações em breve.')">
          <i class="fa-solid fa-gear nav-icon"></i>
          <span>Configurações</span>
        </div>
        <div class="nav-item" onclick="Toast.info('Suporte via support@flow.io')">
          <i class="fa-regular fa-circle-question nav-icon"></i>
          <span>Ajuda</span>
        </div>
      </div>`;

    el.innerHTML = html;
  }

  return { render };
})();

/* Global helper called by nav items inside projects */
function openProject(projectId, view = 'science') {
  AppState.setProject(projectId);
  Router.navigate(view);
}
