/** Toolbar button ids hidden in shop-worker focus (fabrication preset subset). */
export const SHOP_HIDDEN_TOOLBAR_BUTTON_IDS = new Set([
  'clip-plane',
  'vertical-clip',
  'clip-box',
  'show-all',
  'hide-selected',
  'model-transparency',
  'layout',
  'multi-pane',
  'single',
]);

const SHOP_HIDDEN_ICON_NAMES = new Set(['scissors', 'crop', 'visibility_on', 'visibility_off', 'contrast']);

const SHOP_HIDDEN_LABEL_SNIPPETS = [
  'clip plane',
  'clip box',
  'show all',
  'hide selected',
  'model transparency',
  'layout',
  '3-pane',
  'single view',
];

const SHOP_ALLOWED_ICON_NAMES = new Set([
  'cursor',
  'polygon_drag_rectangle',
  'box_select',
  'object_rotate',
  'orbit',
  'pan',
  'window_fit',
  'ruler',
]);

export function collectToolbarSearchRoots(viewer: HTMLElement): ParentNode[] {
  const roots: ParentNode[] = [viewer];
  if (viewer.shadowRoot) {
    roots.push(viewer.shadowRoot);
  }
  return roots;
}

function readModusIconName(icon: Element | null | undefined): string {
  if (!icon) {
    return '';
  }
  const el = icon as HTMLElement & { name?: string };
  return (el.name ?? icon.getAttribute('name') ?? '').trim();
}

function shouldHideShopToolbarButton(iconName: string, labelText: string): boolean {
  const label = labelText.toLowerCase().trim();
  if (SHOP_ALLOWED_ICON_NAMES.has(iconName)) {
    return false;
  }
  if (iconName === 'view_grid' && (label.includes('layout') || label.includes('pane'))) {
    return true;
  }
  if (SHOP_HIDDEN_ICON_NAMES.has(iconName)) {
    return true;
  }
  return SHOP_HIDDEN_LABEL_SNIPPETS.some((snippet) => label.includes(snippet));
}

function hideToolbarControl(el: Element): void {
  const html = el as HTMLElement;
  if (html.dataset.shopToolbarHidden === 'true') {
    return;
  }
  html.dataset.shopToolbarHidden = 'true';
  html.style.display = 'none';
  html.style.pointerEvents = 'none';
}

function findConnectToolbar(root: ParentNode): Element | null {
  const host = root as ParentNode & { querySelector?: (sel: string) => Element | null };
  return (
    host.querySelector?.('.connect-toolbar') ??
    host.querySelector?.('.fab-viewer-3d-toolbar') ??
    host.querySelector?.('[class*="connect-toolbar"]') ??
    null
  );
}

function getButtonHideTarget(btn: HTMLElement): HTMLElement {
  if (btn.getAttribute('aria-haspopup') === 'true') {
    const parent = btn.parentElement;
    if (parent?.tagName === 'DIV') {
      return parent;
    }
  }
  return btn;
}

function hideShopToolbarButton(btn: HTMLElement): void {
  hideToolbarControl(getButtonHideTarget(btn));
}

function isToolbarElementVisible(el: HTMLElement): boolean {
  let node: HTMLElement | null = el;
  while (node) {
    if (node.dataset.shopToolbarHidden === 'true') {
      return false;
    }
    if (node.style.display === 'none') {
      return false;
    }
    if (node.classList.contains('connect-toolbar')) {
      break;
    }
    node = node.parentElement;
  }
  return true;
}

function groupHasVisibleControls(group: Element): boolean {
  return Array.from(group.querySelectorAll('button')).some((btn) => isToolbarElementVisible(btn as HTMLElement));
}

function cleanupEmptyToolbarGroupsAndSpacers(toolbar: Element): void {
  toolbar.querySelectorAll('.connect-toolbar-group').forEach((group) => {
    if (!groupHasVisibleControls(group)) {
      hideToolbarControl(group);
    }
  });

  Array.from(toolbar.children).forEach((child) => {
    const html = child as HTMLElement;
    if (html.classList.contains('connect-toolbar-group')) {
      return;
    }
    if (!isToolbarElementVisible(html)) {
      return;
    }
    if (html.tagName === 'BUTTON') {
      return;
    }
    const hasVisibleButton = Array.from(html.querySelectorAll('button')).some((btn) =>
      isToolbarElementVisible(btn as HTMLElement)
    );
    if (!hasVisibleButton) {
      hideToolbarControl(html);
    }
  });
}

/**
 * Hides clip, visibility, contrast, and layout controls from the fab-3d-viewer
 * connect toolbar when embedded in shop focus. Keeps selection, navigation, fit, and measure.
 */
export function applyShopToolbarRestrictions(root: ParentNode): boolean {
  const toolbar = findConnectToolbar(root);
  if (!toolbar) {
    return false;
  }

  let hiddenAny = false;

  // Connect toolbar renders plain <button data-cy="..."> elements (not modus-wc-button).
  toolbar.querySelectorAll('button[data-cy]').forEach((btn) => {
    const dataCy = btn.getAttribute('data-cy') ?? '';
    if (!isShopToolbarButtonBlocked(dataCy)) {
      return;
    }

    hideShopToolbarButton(btn as HTMLElement);
    hiddenAny = true;
  });

  // Fallback for buttons without data-cy (older viewer builds).
  toolbar.querySelectorAll('button:not([data-shop-toolbar-hidden])').forEach((btn) => {
    if (btn.getAttribute('data-cy')) {
      return;
    }

    const iconName = readModusIconName(btn.querySelector('modus-wc-icon'));
    const labelText = [btn.getAttribute('aria-label'), btn.getAttribute('title'), btn.getAttribute('aria-labelledby')]
      .filter(Boolean)
      .join(' ');

    if (!shouldHideShopToolbarButton(iconName, labelText)) {
      return;
    }

    hideShopToolbarButton(btn as HTMLElement);
    hiddenAny = true;
  });

  cleanupEmptyToolbarGroupsAndSpacers(toolbar);

  return hiddenAny;
}

export function isShopToolbarButtonBlocked(buttonId: string): boolean {
  const rootId = buttonId.includes('.') ? buttonId.slice(0, buttonId.indexOf('.')) : buttonId;
  return SHOP_HIDDEN_TOOLBAR_BUTTON_IDS.has(buttonId) || SHOP_HIDDEN_TOOLBAR_BUTTON_IDS.has(rootId);
}
