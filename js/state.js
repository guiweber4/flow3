/* ============================================================
   STATE.JS — Global State & Sample Data
   FLOW | Scientific Content Platform
   ============================================================ */

const STAGES = {
  upload:    { key: 'upload',    label: 'Upload',    icon: 'fa-cloud-arrow-up',  order: 0 },
  ciencia:   { key: 'ciencia',   label: 'Ciência',   icon: 'fa-microscope',      order: 1 },
  builder:   { key: 'builder',   label: 'Builder',   icon: 'fa-sitemap',         order: 2 },
  studio:    { key: 'studio',    label: 'Studio',    icon: 'fa-paintbrush',      order: 3 },
  review:    { key: 'review',    label: 'Review',    icon: 'fa-check-double',    order: 4 },
  published: { key: 'published', label: 'Publicado', icon: 'fa-circle-check',    order: 5 },
};

const STAGE_ORDER = ['upload', 'ciencia', 'builder', 'studio', 'review', 'published'];

const PRODUCT_COLORS = [
  '#0F766E', '#0284C7', '#7C3AED', '#DC2626',
  '#D97706', '#059669', '#0EA5E9', '#9333EA',
];

/* --- Sample Projects ---------------------------------------- */
const sampleProjects = [
  {
    id: 'proj-1',
    name: 'Campanha Câncer Anal',
    product: 'EPIDEMIO-X',
    color: '#0F766E',
    figmaFile: 'Epidemio_Kit_v3.fig',
    figmaConnected: true,
    stage: 'studio',
    studies: [
      { id: 'st-1', name: 'Grulich_et_al_2012.pdf', pages: 8, size: '1.2 MB', status: 'processed' },
      { id: 'st-2', name: 'Daling_et_al_2004.pdf',  pages: 12, size: '2.1 MB', status: 'processed' },
    ],
    claimsTotal: 9,
    claimsApproved: 7,
    slidesTotal: 6,
    updatedAt: '2026-05-10',
    createdAt: '2026-04-15',
    owner: 'Ana Lima',
  },
  {
    id: 'proj-2',
    name: 'Vacinação HPV Adultos',
    product: 'IMMUNO-BOOST',
    color: '#7C3AED',
    figmaFile: null,
    figmaConnected: false,
    stage: 'builder',
    studies: [
      { id: 'st-3', name: 'Giuliano_et_al_2021.pdf', pages: 15, size: '3.4 MB', status: 'processed' },
    ],
    claimsTotal: 5,
    claimsApproved: 5,
    slidesTotal: 0,
    updatedAt: '2026-05-08',
    createdAt: '2026-04-28',
    owner: 'Carlos Melo',
  },
  {
    id: 'proj-3',
    name: 'Rastreio Colposcopia',
    product: 'DERM-SCOPE',
    color: '#0284C7',
    figmaFile: 'DermScope_UI.fig',
    figmaConnected: true,
    stage: 'review',
    studies: [
      { id: 'st-4', name: 'Arbyn_et_al_2020.pdf',   pages: 22, size: '4.8 MB', status: 'processed' },
      { id: 'st-5', name: 'Massad_et_al_2019.pdf',  pages: 10, size: '1.9 MB', status: 'processed' },
      { id: 'st-6', name: 'Wright_et_al_2022.pdf',  pages: 18, size: '3.2 MB', status: 'processed' },
    ],
    claimsTotal: 14,
    claimsApproved: 14,
    slidesTotal: 10,
    updatedAt: '2026-05-11',
    createdAt: '2026-03-20',
    owner: 'Beatriz Costa',
  },
  {
    id: 'proj-4',
    name: 'Imunossuprimidos — Risco HPV',
    product: 'EPIDEMIO-X',
    color: '#0F766E',
    figmaFile: null,
    figmaConnected: false,
    stage: 'ciencia',
    studies: [
      { id: 'st-7', name: 'Frisch_et_al_2003.pdf', pages: 9, size: '1.7 MB', status: 'processing' },
    ],
    claimsTotal: 3,
    claimsApproved: 0,
    slidesTotal: 0,
    updatedAt: '2026-05-12',
    createdAt: '2026-05-10',
    owner: 'Ana Lima',
  },
];

/* --- Application State -------------------------------------- */
const AppState = {
  // Projects
  projects: [...sampleProjects],
  currentProjectId: null,

  // Active view
  view: 'dashboard',

  // Dashboard filters
  filterStage: 'all',
  searchQuery: '',

  /* Getters */
  get currentProject() {
    return this.projects.find(p => p.id === this.currentProjectId) || null;
  },

  get stats() {
    const total     = this.projects.length;
    const claims    = this.projects.reduce((s, p) => s + p.claimsApproved, 0);
    const slides    = this.projects.reduce((s, p) => s + p.slidesTotal, 0);
    const inReview  = this.projects.filter(p => p.stage === 'review').length;
    return { total, claims, slides, inReview };
  },

  get filteredProjects() {
    return this.projects.filter(p => {
      const matchStage  = this.filterStage === 'all' || p.stage === this.filterStage;
      const q           = this.searchQuery.toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || p.product.toLowerCase().includes(q);
      return matchStage && matchSearch;
    });
  },

  /* Mutations */
  addProject(project) {
    this.projects.unshift(project);
  },

  setView(viewId) {
    this.view = viewId;
  },

  setProject(projectId) {
    this.currentProjectId = projectId;
  },
};

/* Helper: get stage display config */
function getStageConfig(stageKey) {
  return STAGES[stageKey] || STAGES.upload;
}

/* Helper: get next stage */
function getNextStage(current) {
  const idx = STAGE_ORDER.indexOf(current);
  return STAGE_ORDER[idx + 1] || current;
}

/* Helper: format date */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

/* Helper: time ago */
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const d    = new Date(dateStr);
  const now  = new Date('2026-05-12');
  const diff = Math.floor((now - d) / 86400000);
  if (diff === 0) return 'hoje';
  if (diff === 1) return 'ontem';
  if (diff < 7)  return `há ${diff} dias`;
  if (diff < 30) return `há ${Math.floor(diff / 7)} semanas`;
  return formatDate(dateStr);
}
