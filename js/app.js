/* ============================================================
   APP.JS — Application Boot & Init
   FLOW | Scientific Content Platform
   ============================================================ */

/* Register placeholder hooks for future views */
['science', 'builder', 'studio', 'review'].forEach(viewId => {
  if (!ViewHooks[viewId]) {
    ViewHooks[viewId] = function () {
      const el = document.getElementById(`view-${viewId}`);
      if (el) {
        el.innerHTML = `
          <div class="empty-state" style="flex:1; justify-content:center;">
            <div class="empty-state-icon">
              <i class="fa-solid fa-hammer"></i>
            </div>
            <h3>Etapa em construção</h3>
            <p>Este módulo será entregue na próxima etapa de desenvolvimento. <br>
               O projeto <strong>${AppState.currentProject?.name || ''}</strong> já está salvo e aguardando.</p>
            <button class="btn btn-outline" onclick="Router.navigate('dashboard')">
              <i class="fa-solid fa-arrow-left"></i> Voltar ao Dashboard
            </button>
          </div>
        `;
      }
    };
  }
});

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Init dashboard sub-modules
  Dashboard.initFilters();
  Dashboard.initNewProjectModal();

  // Start on dashboard
  Router.navigate('dashboard');
});
