// NOTE: 'fabui-viewer-mode' (viewer mode preference) was removed in the FAB-611
// §8.4 decommission — the federated viewer is the only implementation; a stale
// localStorage value is simply ignored.
export const STORAGE_KEYS = {
  mockDataMode: 'fabui-sandbox-mock-data-mode',
  extraMockProjects: 'fabui-extra-mock-projects',
  shopModeEntry: 'fabui-shop-mode-entry',
  projectsViewMode: 'fabui-projects-view-mode',
  savedContacts: 'fabui_saved_contacts',
  bomPanelLayout: 'bom-panel-layout',
  bomToolbarCollapsed: 'bom-toolbar-collapsed',
  iconSetMode: 'fabui-icon-set-mode',
} as const;
