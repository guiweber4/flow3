/* ============================================================
   DASHBOARD.JS — Dashboard View Logic
   FLOW | Scientific Content Platform
   ============================================================ */

/* ============================================================
   RENDER DASHBOARD
   ============================================================ */
ViewHooks['dashboard'] = function mountDashboard() {
  AppState.setProject(null);
  Dashboard.renderStats();
  Dashboard.renderProjects();
};

const Dashboard = (() => {

  /* --- Stats Cards ----------------------------------------- */
  function renderStats() {
    const s   = AppState.stats;
    const el  = document.getElementById('dash-stats');
    if (!el) return;

    el.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon-wrap stat-icon-teal">
          <i class="fa-solid fa-folder-open"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${s.total}</div>
          <div class="stat-label">Projetos ativos</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon-wrap stat-icon-blue">
          <i class="fa-solid fa-quote-left"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${s.claims}</div>
          <div class="stat-label">Claims aprovados</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon-wrap stat-icon-amber">
          <i class="fa-solid fa-layer-group"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${s.slides}</div>
          <div class="stat-label">Slides criados</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon-wrap stat-icon-violet">
          <i class="fa-solid fa-magnifying-glass-chart"></i>
        </div>
        <div class="stat-info">
          <div class="stat-value">${s.inReview}</div>
          <div class="stat-label">Em validação</div>
        </div>
      </div>
    `;
  }

  /* --- Project Grid ---------------------------------------- */
  function renderProjects() {
    const grid = document.getElementById('dash-projects');
    if (!grid) return;

    const projects = AppState.filteredProjects;

    if (projects.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon"><i class="fa-solid fa-folder-plus"></i></div>
          <h3>Nenhum projeto encontrado</h3>
          <p>Crie um novo projeto para começar a construir conteúdo científico de alto impacto.</p>
          <button class="btn btn-primary" onclick="Modal.open('modal-new-project')">
            <i class="fa-solid fa-plus"></i> Criar Projeto
          </button>
        </div>
      `;
      return;
    }

    grid.innerHTML = projects.map(p => renderProjectCard(p)).join('') +
      `<div class="project-card-add" onclick="Modal.open('modal-new-project')">
        <i class="fa-solid fa-plus"></i>
        <span>Novo Projeto</span>
        <p style="font-size:12px; margin-top:4px;">Crie uma nova campanha científica</p>
      </div>`;
  }

  /* --- Single Project Card ---------------------------------- */
  function renderProjectCard(p) {
    const stageOrder = STAGE_ORDER;
    const currentIdx = stageOrder.indexOf(p.stage);
    const stagesCfg  = [
      { key: 'ciencia',   label: 'Ciência',   icon: 'fa-microscope'  },
      { key: 'builder',   label: 'Builder',   icon: 'fa-sitemap'     },
      { key: 'studio',    label: 'Studio',    icon: 'fa-paintbrush'  },
      { key: 'review',    label: 'Validação', icon: 'fa-check-double'},
      { key: 'published', label: 'Publicado', icon: 'fa-circle-check'},
    ];

    const pipelineHtml = stagesCfg.map((st, i) => {
      const stIdx   = stageOrder.indexOf(st.key);
      const isDone  = stIdx < currentIdx;
      const isActive= st.key === p.stage;
      const stepCls = isDone ? 'done' : isActive ? 'active' : '';
      const icon    = isDone
        ? `<i class="fa-solid fa-check" style="font-size:9px;"></i>`
        : isActive
        ? `<i class="fa-solid ${st.icon}" style="font-size:9px;"></i>`
        : `<span style="font-size:8px; font-weight:700;">${i+1}</span>`;
      const line    = i < stagesCfg.length - 1
        ? `<div class="pipeline-line"></div>`
        : '';
      return `
        <div class="card-pipeline-step ${stepCls}">
          <div class="pipeline-node">${icon}</div>
          <div class="pipeline-tooltip">${st.label}</div>
          ${line}
        </div>`;
    }).join('');

    const figmaTag = p.figmaConnected
      ? `<div class="figma-tag"><i class="fa-brands fa-figma"></i> ${p.figmaFile}</div>`
      : `<div class="figma-tag disconnected"><i class="fa-brands fa-figma"></i> Figma não conectado</div>`;

    const stageCls  = `stage-${p.stage}`;
    const stageLabel = STAGES[p.stage]?.label || p.stage;

    const studiesStr = pluralize(p.studies.length, 'estudo');
    const claimsStr  = `${p.claimsApproved}/${p.claimsTotal} claims`;

    return `
      <div class="project-card" onclick="openProject('${p.id}', '${p.stage}')">
        <div class="project-card-bar" style="background:${p.color};"></div>
        <div class="project-card-body">
          <div class="project-card-top">
            <div>
              <div class="project-name">${p.name}</div>
              <div class="project-product">${p.product}</div>
            </div>
            <span class="badge badge-stage ${stageCls}">${stageLabel}</span>
          </div>

          <div class="project-card-meta">
            <div class="project-meta-item">
              <i class="fa-solid fa-file-pdf" style="color:#EF4444;"></i>
              ${studiesStr}
            </div>
            <div class="project-meta-item">
              <i class="fa-solid fa-quote-left" style="color:${p.color};"></i>
              ${claimsStr}
            </div>
            ${p.slidesTotal > 0 ? `
            <div class="project-meta-item">
              <i class="fa-solid fa-layer-group" style="color:#F59E0B;"></i>
              ${pluralize(p.slidesTotal, 'slide')}
            </div>` : ''}
          </div>

          <div class="card-pipeline">${pipelineHtml}</div>
        </div>

        <div class="project-card-footer">
          ${figmaTag}
          <span class="card-updated">
            <i class="fa-regular fa-clock" style="margin-right:4px;"></i>
            ${timeAgo(p.updatedAt)}
          </span>
        </div>
      </div>
    `;
  }

  /* --- Search & Filter ------------------------------------- */
  function initFilters() {
    // Search
    const searchInput = document.getElementById('dash-search');
    if (searchInput) {
      searchInput.addEventListener('input', debounce(e => {
        AppState.searchQuery = e.target.value;
        renderProjects();
      }, 200));
    }

    // Filter tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        AppState.filterStage = tab.dataset.stage || 'all';
        renderProjects();
      });
    });
  }

  /* --- New Project Modal ----------------------------------- */
  let selectedColor = PRODUCT_COLORS[0];

  function initNewProjectModal() {
    // Color swatches
    const swatchRow = document.getElementById('color-swatches');
    if (swatchRow) {
      swatchRow.innerHTML = PRODUCT_COLORS.map(c => `
        <div class="product-color-swatch ${c === selectedColor ? 'selected' : ''}"
             style="background:${c}; color:${c};"
             data-color="${c}"
             onclick="Dashboard.selectColor('${c}')">
        </div>
      `).join('');
    }

    // Form submit
    const form = document.getElementById('new-project-form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        createProject(new FormData(form));
      });
    }
  }

  function selectColor(color) {
    selectedColor = color;
    document.querySelectorAll('.product-color-swatch').forEach(s => {
      s.classList.toggle('selected', s.dataset.color === color);
    });
  }

  function createProject(formData) {
    const name    = document.getElementById('np-name')?.value?.trim();
    const product = document.getElementById('np-product')?.value?.trim();
    const figma   = document.getElementById('np-figma')?.value?.trim();

    if (!name) {
      Toast.error('Nome do projeto é obrigatório.');
      return;
    }
    if (!product) {
      Toast.error('Nome do produto é obrigatório.');
      return;
    }

    const newProject = {
      id:             uid('proj'),
      name,
      product,
      color:          selectedColor,
      figmaFile:      figma ? figma.split('/').pop() : null,
      figmaConnected: !!figma,
      stage:          'upload',
      studies:        [],
      claimsTotal:    0,
      claimsApproved: 0,
      slidesTotal:    0,
      updatedAt:      new Date().toISOString().split('T')[0],
      createdAt:      new Date().toISOString().split('T')[0],
      owner:          'Você',
    };

    AppState.addProject(newProject);
    Modal.close('modal-new-project');
    Toast.success(`Projeto "${name}" criado com sucesso!`);

    // Reset form
    ['np-name', 'np-product', 'np-figma'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    selectedColor = PRODUCT_COLORS[0];

    // Re-render
    renderStats();
    renderProjects();

    // Navigate to the new project's science view
    setTimeout(() => {
      AppState.setProject(newProject.id);
      Router.navigate('science');
    }, 600);
  }

  return {
    renderStats,
    renderProjects,
    renderProjectCard,
    initFilters,
    initNewProjectModal,
    selectColor,
    createProject,
  };
})();
