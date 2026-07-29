import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, Injector, OnDestroy, afterEveryRender, inject, isDevMode } from '@angular/core';
import { BehaviorSubject, distinctUntilChanged } from 'rxjs';

import { STORAGE_KEYS } from '../constants/storage-keys.constants';
import { FABUI_LEGACY_ICON_AGGREGATION_WARNINGS, FABUI_LEGACY_ICON_MAP } from '../icon-mode/icon-mappings';

export type IconSetMode = 'legacy' | 'new';

/**
 * When false, the Modus CSS icon bridge is off: no `/assets/modus-icons-css` stylesheets are
 * injected, {@link IconModeService.setMode} rejects `'new'`, and the Settings toggle is hidden.
 * Re-enable when `@trimble-oss/modus-icons-css` is a workspace dependency again.
 */
const MODUS_CSS_ICON_MODE_ENABLED = false;

const ATTR_REPLACED = 'data-fabui-css-replaced';
const ICON_CLASS_PREFIX = 'modus-icon-';
const ICON_CHILD_ATTR = 'data-fabui-css-icon';
const STYLESHEET_MARKER_ATTR = 'data-fabui-icons-css';

/** Replaced-navbar-button marker (child span); applied when inner SVG hidden for CSS mask swap */
const NAVBAR_OVERLAY_ATTR = 'data-fabui-navbar-overlay';
const NAVBAR_BTN_REPLACED_ATTR = 'data-fabui-navbar-replaced';

/**
 * `<modus-wc-navbar>` ships hard-coded inline SVGs for its action buttons; they aren't
 * `<modus-wc-icon>` hosts so the document-wide swap can't reach them. We match by
 * the button's `aria-label`, which Stencil sets verbatim from the navbar's render.
 * See: node_modules/@trimble-oss/moduswebcomponents/esm/modus-wc-navbar.entry.js
 */
const NAVBAR_ARIA_TO_SLUG: ReadonlyMap<string, string> = new Map([
  ['Main menu', 'list'],
  ['Notifications', 'bell'],
  ['Help', 'question'],
  ['Apps', 'squares-four'],
  ['AI assistant', 'sparkle'],
  ['More options', 'dots-three-vertical'],
  ['Search', 'magnifying-glass'],
]);

/**
 * Per-button overrides keyed by the nearest ancestor's `data-cy` value. The 3D viewer
 * (Cfe/full preset) reuses generic legacy names like `refresh` for several distinct buttons
 * (orbit, reset rotation, side-panel refresh, …). The aggregated `legacy → slug` map can only
 * pick one winner per legacy name, so this lets us steer specific buttons (identified by
 * `data-cy`) to a different Modus CSS slug regardless of which legacy name they ship with.
 */
const VIEWER_DATACY_OVERRIDES: ReadonlyMap<string, string> = new Map([['orbit', 'atom']]);

/**
 * Force the underlying `modus-wc-icon` `name` to a different Modus icon-font glyph, keyed by
 * the nearest `[data-cy]` ancestor. Unlike `VIEWER_DATACY_OVERRIDES` (which paints a CSS mask
 * over the host in `new` mode), this rewrites the legacy font icon itself so legacy mode keeps
 * a consistent line-drawn look across the viewer toolbar — e.g. the @trimble/fab-3d-viewer
 * pan button ships `name="pan"` (4-arrow) or `name="tc-icon-hand"` (custom Connect glyph),
 * but we always want Modus' `hand` glyph for visual parity with surrounding tools.
 */
const VIEWER_DATACY_FORCE_NAME: ReadonlyMap<string, string> = new Map([
  ['pan', 'hand'],
  ['orbit', 'object_rotate'],
]);

/**
 * URLs are served from `/assets/modus-icons-css/` (copied via project.json `assets`).
 * MUST be absolute — relative `assets/...` resolves against the current route and falls
 * through to the SPA `index.html`, which the browser refuses as text/html stylesheet.
 */
const ICON_STYLESHEET_HREFS = [
  '/assets/modus-icons-css/modus-icons-regular.min.css',
  '/assets/modus-icons-css/modus-icons-fill.min.css',
  '/assets/modus-icons-css/modus-icons-duotone.min.css',
] as const;

function resolveMaskUrl(doc: Document, slug: string, cache: Map<string, string>): string | null {
  const cached = cache.get(slug);
  if (cached) return cached;
  if (!doc?.documentElement) return null;
  const raw = getComputedStyle(doc.documentElement).getPropertyValue(`--modus-icon-${slug}`).trim();
  if (!raw) return null;
  cache.set(slug, raw);
  return raw;
}

/** ModusStencil `reflect: false` on `name`; prefer the live DOM property Angular sets via `[name]`. */
function legacyIconName(host: HTMLElement): string {
  const typed = host as HTMLElement & { name?: unknown };
  if (typeof typed.name === 'string' && typed.name.trim()) {
    return typed.name.trim();
  }
  return host.getAttribute('name')?.trim() ?? '';
}

/** Same as {@link legacyIconName} for `size` (reflect: false). */
function legacyIconSize(host: HTMLElement): string {
  const typed = host as HTMLElement & { size?: unknown };
  if (typeof typed.size === 'string' && typed.size.trim()) {
    return typed.size.trim().toLowerCase();
  }
  return (host.getAttribute('size') ?? 'md').toLowerCase();
}

function fontSizeForModusSize(sizeKey: string): string {
  switch (sizeKey) {
    case 'xs':
      return '1rem';
    case 'sm':
      return '1.25rem';
    case 'lg':
      return '2rem';
    case 'xl':
      return '4rem';
    case 'md':
    default:
      return '1.5rem';
  }
}

/**
 * Deep-walks `modus-wc-navbar` including nested ShadowRoots and slotted light-DOM descendants
 * so toolbar `modus-wc-button` icons are reachable.
 */
function collectNavbarAriaButtons(navbar: HTMLElement): HTMLElement[] {
  const results: HTMLElement[] = [];
  const visit = (el: HTMLElement): void => {
    if (el.tagName.toLowerCase() === 'modus-wc-button' && el.hasAttribute('aria-label')) {
      results.push(el);
    }
    if (el.shadowRoot) {
      Array.from(el.shadowRoot.children).forEach((child) => {
        if (child instanceof HTMLElement) visit(child);
      });
    }
    Array.from(el.children).forEach((child) => {
      if (child instanceof HTMLElement) visit(child);
    });
  };
  visit(navbar);
  return [...new Set(results)];
}

/**
 * Per-user toggle: legacy Modus WC icons vs Modus CSS icons (`modus-icon-*`).
 * Document-wide `MutationObserver` syncs every `modus-wc-icon` without per-component imports.
 *
 * Note: Modus `modus-wc-icon` sets `reflect: false` on `name` / `size` / `decorative`, so Angular
 * `[name]` updates the **property** only. We read `name` from the property first, then fall back
 * to the attribute, and use `afterEveryRender` so bindings are applied before we sync.
 */
@Injectable({ providedIn: 'root' })
export class IconModeService implements OnDestroy {
  private readonly modeSubject = new BehaviorSubject<IconSetMode>(IconModeService.readStoredMode());

  readonly mode$ = this.modeSubject.asObservable().pipe(distinctUntilChanged());

  private readonly doc: Document;
  private readonly injector = inject(Injector);
  private observer: MutationObserver | null = null;
  /** Per-instance cache of resolved `--modus-icon-{slug}` CSS custom property URLs. */
  private readonly maskUrlCache = new Map<string, string>();
  /** Per-instance set of slugs for which a dev warning has already been emitted. */
  private readonly warnedSlugs = new Set<string>();
  /**
   * Dirty flag set by `setMode()` so that the `afterEveryRender` write phase only performs
   * a full document-wide sweep when the icon mode actually changes, rather than on every
   * Angular change-detection cycle. The MutationObserver handles incremental per-host
   * updates; `afterEveryRender` is only needed to react to mode changes.
   */
  private needsFullSync = false;
  private readonly afterRenderCleanup = afterEveryRender(
    {
      write: () => {
        if (!this.needsFullSync) return;
        this.needsFullSync = false;
        this.syncAllHosts();
        if (this.modeSubject.value === 'new') {
          this.syncAllNavbars();
        }
      },
    },
    { injector: this.injector }
  );

  constructor(@Inject(DOCUMENT) document: Document) {
    this.doc = document;
    this.clearStaleCssIconPreferenceInStorage();

    if (isDevMode() && FABUI_LEGACY_ICON_AGGREGATION_WARNINGS.length > 0) {
      for (const line of FABUI_LEGACY_ICON_AGGREGATION_WARNINGS) {
        // eslint-disable-next-line no-console -- dev-only aggregation conflict report
        console.warn(line);
      }
    }
    if (isDevMode()) {
      // eslint-disable-next-line no-console -- dev-only mapping count
      console.info(`[fabui-design icon mode] Loaded ${FABUI_LEGACY_ICON_MAP.size} legacy→CSS mappings.`);
    }

    this.applyHtmlDataAttribute(this.modeSubject.value);
    this.ensureIconStylesheetsLoaded();

    this.modeSubject.pipe(distinctUntilChanged()).subscribe(() => {
      void this.syncAllHosts();
      void this.syncAllNavbars();
    });

    this.scheduleDomObserverBootstrap();
  }

  /**
   * Inject `<link rel="stylesheet">` tags for the Modus CSS icon set if they aren't already present.
   * The CSS files are copied to `/assets/modus-icons-css/` via `apps/fabui-design/project.json`.
   * On load completion we clear the URL cache and trigger a resync so previously-failed lookups recover.
   */
  private ensureIconStylesheetsLoaded(): void {
    if (!MODUS_CSS_ICON_MODE_ENABLED) return;
    if (!this.doc?.head) return;
    for (const href of ICON_STYLESHEET_HREFS) {
      const existing = this.doc.head.querySelector(`link[${STYLESHEET_MARKER_ATTR}="${href}"]`);
      if (existing) continue;
      const link = this.doc.createElement('link');
      link.rel = 'stylesheet';
      link.setAttribute(STYLESHEET_MARKER_ATTR, href);
      link.href = href;
      link.addEventListener('load', () => {
        this.maskUrlCache.clear();
        this.warnedSlugs.clear();
        this.syncAllHosts();
        this.syncAllNavbars();
      });
      link.addEventListener('error', () => {
        if (isDevMode()) {
          // eslint-disable-next-line no-console -- diagnostic when assets aren't served
          console.error(
            `[fabui-design icon mode] Failed to load ${href}; check apps/fabui-design/project.json assets.`
          );
        }
      });
      this.doc.head.appendChild(link);
    }
  }

  observeMode() {
    return this.mode$;
  }

  getMode(): IconSetMode {
    return this.modeSubject.value;
  }

  setMode(mode: IconSetMode): void {
    if (mode !== 'legacy' && mode !== 'new') return;
    if (!MODUS_CSS_ICON_MODE_ENABLED && mode === 'new') return;

    if (this.modeSubject.value !== mode) {
      this.modeSubject.next(mode);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.iconSetMode, mode);
    } catch {
      /* private mode */
    }
    this.applyHtmlDataAttribute(mode);
    this.needsFullSync = true;
  }

  syncHost(host: HTMLElement): void {
    this.applyHost(host, this.modeSubject.value, FABUI_LEGACY_ICON_MAP);
  }

  ngOnDestroy(): void {
    this.afterRenderCleanup.destroy();
    this.observer?.disconnect();
    this.observer = null;
  }

  private static readStoredMode(): IconSetMode {
    if (!MODUS_CSS_ICON_MODE_ENABLED) {
      return 'legacy';
    }
    try {
      return localStorage.getItem(STORAGE_KEYS.iconSetMode) === 'new' ? 'new' : 'legacy';
    } catch {
      return 'legacy';
    }
  }

  /** If CSS icon mode is off, drop a stale `new` value from localStorage so nothing re-enables it later. */
  private clearStaleCssIconPreferenceInStorage(): void {
    if (MODUS_CSS_ICON_MODE_ENABLED) return;
    try {
      if (localStorage.getItem(STORAGE_KEYS.iconSetMode) === 'new') {
        localStorage.setItem(STORAGE_KEYS.iconSetMode, 'legacy');
      }
    } catch {
      /* private mode */
    }
  }

  private applyHtmlDataAttribute(mode: IconSetMode): void {
    if (!this.doc?.documentElement) return;
    this.doc.documentElement.setAttribute('data-icon-mode', mode);
  }

  private syncAllHosts(): void {
    if (!this.doc.body) return;
    this.doc.querySelectorAll('modus-wc-icon').forEach((node) => {
      this.applyHost(node as HTMLElement, this.modeSubject.value, FABUI_LEGACY_ICON_MAP);
    });
  }

  private syncAllNavbars(): void {
    const mode = this.modeSubject.value;
    if (!this.doc.body) return;
    this.doc.querySelectorAll<HTMLElement>('modus-wc-navbar').forEach((nav) => {
      this.applyNavbarOverlay(nav, mode);
    });
  }

  /** `document.body` may be missing when the service is constructed very early (e.g. APP_INITIALIZER). */
  private scheduleDomObserverBootstrap(): void {
    const tryBoot = (): void => {
      if (this.observer) return;
      if (typeof MutationObserver === 'undefined') return;
      if (!this.doc.body) {
        requestAnimationFrame(tryBoot);
        return;
      }
      this.bootstrapDomObserver();
    };
    queueMicrotask(tryBoot);
  }

  private bootstrapDomObserver(): void {
    if (typeof MutationObserver === 'undefined' || !this.doc.body) return;

    queueMicrotask(() => {
      void this.syncAllHosts();
      void this.syncAllNavbars();
    });

    this.observer = new MutationObserver((records) => {
      let navbarsMayHaveChanged = false;
      for (const rec of records) {
        if (rec.type === 'attributes' && rec.target instanceof HTMLElement && rec.target.matches('modus-wc-icon')) {
          this.syncHost(rec.target);
          continue;
        }
        if (rec.type !== 'childList') continue;
        navbarsMayHaveChanged = true;
        rec.addedNodes.forEach((added) => {
          IconModeService.scanAdded(added, (h) => this.syncHost(h));
        });
      }
      if (navbarsMayHaveChanged && this.modeSubject.value === 'new') {
        void this.syncAllNavbars();
      }
    });

    this.observer.observe(this.doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['name', 'size', 'decorative'],
    });
  }

  private static scanAdded(root: Node, visit: (host: HTMLElement) => void): void {
    if (!(root instanceof HTMLElement)) return;
    if (root.matches('modus-wc-icon')) {
      visit(root);
    }
    root.querySelectorAll('modus-wc-icon').forEach((el) => visit(el as HTMLElement));
  }

  private applyHost(host: HTMLElement, mode: IconSetMode, map: ReadonlyMap<string, string>): void {
    const doc = this.doc;
    /**
     * Walk up to the nearest `[data-cy]` ancestor — the 3D viewer toolbar tags every button
     * with `data-cy={id}` (e.g. `orbit`, `pan`). Lets us override generic legacy names
     * (`refresh`, `screen`, …) for specific buttons without touching the global aggregation.
     */
    const cyAncestor = host.closest<HTMLElement>('[data-cy]');
    const cy = cyAncestor?.getAttribute('data-cy') ?? '';

    /**
     * Force-rename the underlying icon `name` so the legacy Modus icon font itself renders the
     * desired glyph. Runs in both modes so the swap is visible without flipping the user-level
     * "Modus icons set" toggle. Setting the attribute reaches Stencil's `attributeChangedCallback`
     * which mirrors it to the prop, triggering a re-render of the shadow `<i>` content.
     */
    const forcedName = cy ? VIEWER_DATACY_FORCE_NAME.get(cy) : undefined;
    if (forcedName && legacyIconName(host) !== forcedName) {
      try {
        (host as HTMLElement & { name?: unknown }).name = forcedName;
      } catch {
        /* name property not exposed — attribute write below is sufficient */
      }
      if (host.getAttribute('name') !== forcedName) {
        host.setAttribute('name', forcedName);
      }
    }

    const legacyName = legacyIconName(host);
    const mappedSlug = legacyName ? map.get(legacyName) : undefined;
    const overrideSlug = cy ? VIEWER_DATACY_OVERRIDES.get(cy) : undefined;
    const newSlug = overrideSlug ?? mappedSlug;

    const removeIconClasses = (): void => {
      const drop: string[] = [];
      host.classList.forEach((cls) => {
        if (cls.startsWith(ICON_CLASS_PREFIX)) drop.push(cls);
      });
      drop.forEach((cls) => host.classList.remove(cls));
    };

    const clearReplacement = (): void => {
      host.removeAttribute(ATTR_REPLACED);
      host.style.removeProperty('font-size');
      host.style.removeProperty('mask-image');
      host.style.removeProperty('-webkit-mask-image');
      removeIconClasses();
      host.querySelector<HTMLElement>(`:scope > [${ICON_CHILD_ATTR}]`)?.remove();
    };

    if (mode === 'legacy' || !legacyName || !newSlug) {
      clearReplacement();
      return;
    }

    const url = resolveMaskUrl(doc, newSlug, this.maskUrlCache);
    if (!url) {
      if (isDevMode() && !this.warnedSlugs.has(newSlug)) {
        this.warnedSlugs.add(newSlug);
        // eslint-disable-next-line no-console -- diagnostic when modus-icons-css isn't loaded for this slug
        console.warn(
          `[fabui-design icon mode] Could not resolve --modus-icon-${newSlug}; check that @trimble-oss/modus-icons-css is loaded.`
        );
      }
      clearReplacement();
      return;
    }

    /**
     * The host paints the masked glyph itself; sizes derive from the existing modus-wc-icon
     * `size` attribute (mapped to font-size, which our 1em box uses). This keeps `xs`/`sm`/`md`
     * dimensions consistent with the legacy renderer rather than the modus-icons-css default of
     * a fixed 24×24 box.
     */
    host.setAttribute(ATTR_REPLACED, 'true');
    host.style.setProperty('mask-image', url, 'important');
    host.style.setProperty('-webkit-mask-image', url, 'important');
    host.style.fontSize = fontSizeForModusSize(legacyIconSize(host));
    const targetClass = `${ICON_CLASS_PREFIX}${newSlug}`;
    if (!host.classList.contains(targetClass)) {
      removeIconClasses();
      host.classList.add(targetClass);
    }
    host.querySelector<HTMLElement>(`:scope > [${ICON_CHILD_ATTR}]`)?.remove();
  }

  private applyNavbarOverlay(navbar: HTMLElement, mode: IconSetMode): void {
    const doc = this.doc;
    const buttons = collectNavbarAriaButtons(navbar);

    for (const btn of buttons) {
      const label = btn.getAttribute('aria-label') ?? '';
      const slug = NAVBAR_ARIA_TO_SLUG.get(label);

      const restoreOriginal = (): void => {
        btn.removeAttribute(NAVBAR_BTN_REPLACED_ATTR);
        btn.querySelector<HTMLElement>(`[${NAVBAR_OVERLAY_ATTR}]`)?.remove();
      };

      if (mode === 'legacy' || !slug) {
        restoreOriginal();
        continue;
      }

      const url = resolveMaskUrl(doc, slug, this.maskUrlCache);
      if (!url) {
        restoreOriginal();
        continue;
      }

      let overlay = btn.querySelector<HTMLElement>(`[${NAVBAR_OVERLAY_ATTR}]`);
      if (!overlay) {
        overlay = doc.createElement('span');
        overlay.setAttribute(NAVBAR_OVERLAY_ATTR, slug);
        overlay.setAttribute('aria-hidden', 'true');
        btn.appendChild(overlay);
      } else {
        overlay.setAttribute(NAVBAR_OVERLAY_ATTR, slug);
      }
      overlay.style.setProperty('mask-image', url, 'important');
      overlay.style.setProperty('-webkit-mask-image', url, 'important');
      btn.setAttribute(NAVBAR_BTN_REPLACED_ATTR, slug);
    }
  }
}
