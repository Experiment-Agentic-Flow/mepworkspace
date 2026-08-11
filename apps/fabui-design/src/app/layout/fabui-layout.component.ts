import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  signal,
  HostListener,
  computed,
  ElementRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterModule,
} from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ShopSessionService } from '@hcworkspace/fabui-design/shop-floor/data-access';
import { filter, map, Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { LayoutMenuFacade } from '../+state/layout-menu.facade';
import { NavigationStateService } from '../module-services/navigation-state.service';
import { FeatureVisibilityService, extractModusValue } from '@hcworkspace/fabui-design/shared/util';

// Modus 2.0 Components
import {
  ModusWcNavbarComponent,
  ModusWcSideNavigationComponent,
  ModusWcMenuComponent,
  ModusWcMenuItemComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
  ModusWcSelectComponent,
  ModusWcButtonComponent,
} from '@hcworkspace/fabui-design/ui-components';

interface MenuItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  items?: MenuItem[];
}

/**
 * FAB UI Design layout component using Modus 2.0 navigation components
 * Uses modus-wc-navbar for top navigation and modus-wc-side-navigation for sidebar
 * Supports expandable sub-menus for Developer Tools section
 */
@Component({
  selector: 'fabui-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ModusWcNavbarComponent,
    ModusWcSideNavigationComponent,
    ModusWcMenuComponent,
    ModusWcMenuItemComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    ModusWcSelectComponent,
    ModusWcButtonComponent,
  ],
  templateUrl: './fabui-layout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./fabui-layout.component.scss'],
})
export class FabuiLayoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private navigationLoadingTimer: ReturnType<typeof setTimeout> | null = null;

  /** modus-wc-navbar host — used to locate the notifications bell + panel (may be inside shadow roots). */
  @ViewChild('fabNavbar', { read: ElementRef }) private navbarRef?: ElementRef<HTMLElement>;

  /** Tracks Modus notifications dropdown open state for resize re-positioning. */
  notificationsMenuOpen = signal(false);

  // Responsive state - mobile (≤768px) uses overlay, desktop uses push
  isMobileView = signal(false);
  routeLoading = signal(false);

  // Navigation state signals
  sideNavExpanded = signal(false);
  authUserName = signal('');
  isShopRoute = signal(false);

  // Separate top and bottom menu items
  topMenuItems = signal<MenuItem[]>([]);
  bottomMenuItems = signal<MenuItem[]>([]);

  // Flattened menu items (all items at same level, no nesting)
  flattenedTopMenuItems = computed(() => this.flattenMenuItems(this.topMenuItems()));
  flattenedBottomMenuItems = computed(() => this.flattenMenuItems(this.bottomMenuItems()));

  readonly layoutMenuFacade = inject(LayoutMenuFacade);
  readonly shopSession = inject(ShopSessionService);
  readonly featureVisibility = inject(FeatureVisibilityService);

  // Profile dropdown state (kept for compatibility)
  showProfileDropdown = signal(false);

  userCard = computed(() => ({
    name: this.authUserName() || 'User',
    email: '',
  }));

  readonly showVisibilityBanner = computed(() => {
    if (!this.featureVisibility.canUseLocalOverrides) return false;
    if (this.featureVisibility.isPreviewExternalMode()) return true;
    if (this.featureVisibility.isActivePresetCustomized()) return true;
    const activePreset = this.featureVisibility.activePreset();
    const targets = this.featureVisibility.deploymentTargets();
    const isDeploymentPreset = activePreset && (activePreset.id === targets.dev || activePreset.id === targets.prod);
    // Suppress banner for deployment presets only when feature visibility controls
    // are still accessible — if the preset hides them, keep the banner as escape hatch.
    if (isDeploymentPreset && this.featureVisibility.isVisible('featureVisibilityControls')()) return false;
    // Always show banner when a non-default local preset is active so the user can switch back.
    if (activePreset && activePreset.id !== 'internal-all') return true;
    if (activePreset) return false;
    return this.featureVisibility.hasAnyOverrides();
  });
  readonly visibilityBannerMessage = computed(() => {
    if (this.featureVisibility.isPreviewExternalMode()) return 'Previewing external visibility mode (local only).';
    if (this.featureVisibility.isActivePresetCustomized())
      return 'Feature visibility overrides are active (local only).';
    const activePreset = this.featureVisibility.activePreset();
    if (activePreset && activePreset.id !== 'internal-all') return `Active preset: ${activePreset.label}`;
    return 'Feature visibility overrides are active (local only).';
  });
  readonly presetOptions = computed(() =>
    this.featureVisibility.presets().map((preset) => ({ value: preset.id, label: preset.label }))
  );
  readonly activePresetId = computed(() => this.featureVisibility.activePreset()?.id ?? '');
  readonly showNavbarNotifications = this.featureVisibility.isVisible('navbarNotifications');

  /**
   * On shop routes: hide hamburger, notifications, and user button.
   * We render our own avatar button as a sibling of the navbar — entirely
   * outside the web component DOM to avoid all Stencil slot/dropdown issues.
   */
  navbarVisibility = computed(() => ({
    logo: false,
    mainMenu: !this.isShopRoute(),
    user: !this.isShopRoute(),
    apps: false,
    notifications: !this.isShopRoute() && this.showNavbarNotifications(),
    search: false,
    searchInput: false,
    help: false,
    ai: false,
  }));

  /** Worker avatar data for the custom button rendered outside the navbar. */
  shopWorkerAvatar = computed(() => {
    const session = this.shopSession.activeSession();
    if (!session) return null;
    return {
      initials: session.workerInitials || 'W',
      color: session.avatarColor ?? '#0063a3',
      name: session.workerName ?? 'Worker',
    };
  });

  constructor(
    private navigationFacade: NavigationFacade,
    private authFacade: MepAuthenticateFacade,
    private navStateService: NavigationStateService,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {
    toSignal(
      this.router.events.pipe(
        filter((event: any) => event instanceof NavigationEnd),
        map(() => {
          setTimeout(() => {
            const child = this.activatedRoute.firstChild;
            const isSidebarShown = child?.snapshot.data['isSidebarShown'];
            this.layoutMenuFacade.setLayoutMenuVisibility(isSidebarShown);
          });
        })
      )
    );

    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.isShopRoute.set(this.router.url.startsWith('/shop'));
      }
      if (event instanceof NavigationStart) {
        this.startRouteLoadingIndicator();
        return;
      }

      if (event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError) {
        this.stopRouteLoadingIndicator();
      }
    });
    this.isShopRoute.set(this.router.url.startsWith('/shop'));

    // Subscribe to user name — fall back to mockUserName in local auth-bypass mode
    this.authFacade.userName$.pipe(takeUntilDestroyed()).subscribe((name) => {
      this.authUserName.set(name || environment.mockUserName || 'User');
    });

    // Subscribe to sidebar expanded state
    this.navigationFacade.isSidebarExpanded$.pipe(takeUntilDestroyed()).subscribe((expanded) => {
      this.sideNavExpanded.set(expanded);
    });

    // Subscribe to menu options - now separate top and bottom menus
    this.navStateService.menuOptions$.pipe(takeUntilDestroyed()).subscribe((menuOptions) => {
      // Transform menu format for side navigation with sub-menus
      const transformMenuItem = (item: any): MenuItem => ({
        id: item.id,
        label: item.text,
        href: item.items && item.items.length > 0 ? '#' : item.link || '#',
        icon: this.getModusIconName(item.icon),
        items:
          item.items && item.items.length > 0
            ? item.items.map((subItem: any) => transformMenuItem(subItem))
            : undefined,
      });

      const topItems = menuOptions.menuTop.map(transformMenuItem);
      const bottomItems = menuOptions.menuBottom.map(transformMenuItem);

      this.topMenuItems.set(topItems);
      this.bottomMenuItems.set(bottomItems);
    });
  }

  ngOnInit(): void {
    this.checkScreenSize();
  }

  /**
   * Listen for window resize events to detect mobile/desktop transitions
   */
  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
    if (this.notificationsMenuOpen()) {
      this.scheduleAlignNotificationsDropdown();
    }
  }

  /**
   * Check screen size for mobile/desktop mode
   * Mobile (≤768px): overlay mode, auto-collapse when entering
   * Desktop (>768px): push mode, no auto-expand/collapse on resize
   */
  private checkScreenSize(): void {
    const wasMobile = this.isMobileView();
    const width = window.innerWidth;

    this.isMobileView.set(width <= 768);

    // Auto-collapse only when switching TO mobile view (to hide the overlay)
    if (!wasMobile && this.isMobileView()) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
    // No auto-expand when switching to desktop - user controls via hamburger
  }

  ngOnDestroy(): void {
    this.stopRouteLoadingIndicator();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private startRouteLoadingIndicator(): void {
    if (this.navigationLoadingTimer !== null || this.routeLoading()) {
      return;
    }

    this.navigationLoadingTimer = setTimeout(() => {
      this.routeLoading.set(true);
      this.navigationLoadingTimer = null;
    }, 90);
  }

  private stopRouteLoadingIndicator(): void {
    if (this.navigationLoadingTimer !== null) {
      clearTimeout(this.navigationLoadingTimer);
      this.navigationLoadingTimer = null;
    }

    this.routeLoading.set(false);
  }

  /**
   * Modus anchors `.notifications` with a fixed `right` offset meant for a dense Trimble toolbar.
   * That does not match Corsa (bell + profile), so we re-anchor with `position: fixed` to the bell.
   */
  onNotificationsMenuOpenChange(event: Event): void {
    const open = (event as CustomEvent<boolean>).detail;
    this.notificationsMenuOpen.set(open);
    if (open) {
      this.scheduleAlignNotificationsDropdown();
    } else {
      this.clearNotificationsDropdownPosition();
    }
  }

  private scheduleAlignNotificationsDropdown(): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => this.alignNotificationsDropdownToBell());
    });
  }

  private alignNotificationsDropdownToBell(): void {
    if (!this.notificationsMenuOpen()) {
      return;
    }

    const bell =
      this.findInNavbar('modus-wc-button[aria-label="Notifications"]') ??
      this.findInNavbar('button[aria-label="Notifications"]');
    const panel = this.findInNavbar('.notifications');

    if (!bell || !panel || !(panel instanceof HTMLElement)) {
      return;
    }

    const bellRect = bell.getBoundingClientRect();
    const panelEl = panel;
    const panelWidth = panelEl.getBoundingClientRect().width || panelEl.offsetWidth;
    const margin = 4;
    const viewportPad = 8;

    // Align panel right edge with bell right edge (dropdown under trigger).
    let left = bellRect.right - panelWidth;
    const top = bellRect.bottom + margin;

    if (left + panelWidth > window.innerWidth - viewportPad) {
      left = window.innerWidth - panelWidth - viewportPad;
    }
    left = Math.max(viewportPad, left);

    panelEl.style.position = 'fixed';
    panelEl.style.left = `${left}px`;
    panelEl.style.top = `${top}px`;
    panelEl.style.right = 'auto';
    panelEl.style.zIndex = '1003';
  }

  private clearNotificationsDropdownPosition(): void {
    const panel = this.findInNavbar('.notifications');
    if (!panel || !(panel instanceof HTMLElement)) {
      return;
    }
    panel.style.position = '';
    panel.style.left = '';
    panel.style.top = '';
    panel.style.right = '';
    panel.style.zIndex = '';
  }

  /**
   * Query within modus-wc-navbar including nested shadow roots (toolbar, etc.).
   */
  private findInNavbar(selector: string): Element | null {
    const host = this.navbarRef?.nativeElement;
    if (!host) {
      return null;
    }
    if (host.shadowRoot) {
      const hit = this.queryDeep(host.shadowRoot, selector);
      if (hit) {
        return hit;
      }
    }
    return this.queryDeep(host, selector);
  }

  private queryDeep(root: Document | Element | ShadowRoot, selector: string): Element | null {
    const direct = root.querySelector(selector);
    if (direct) {
      return direct;
    }
    const descendants = root.querySelectorAll('*');
    for (let i = 0; i < descendants.length; i++) {
      const el = descendants[i];
      if (el.shadowRoot) {
        const inner = this.queryDeep(el.shadowRoot, selector);
        if (inner) {
          return inner;
        }
      }
    }
    return null;
  }

  /**
   * Toggle hamburger menu (mobile/tablet/desktop)
   */
  onHamburgerClick(): void {
    const newState = !this.sideNavExpanded();
    this.sideNavExpanded.set(newState);
    this.navigationFacade.setIsSidebarExpanded(newState);
  }

  /**
   * Handle mobile backdrop click to close nav
   */
  onMobileBackdropClick(): void {
    this.sideNavExpanded.set(false);
    this.navigationFacade.setIsSidebarExpanded(false);
  }

  /**
   * Handle side navigation expanded state change (from modus-wc-side-navigation)
   */
  onExpandedChange(event: CustomEvent<boolean>): void {
    const expanded = event.detail;
    this.sideNavExpanded.set(expanded);
    this.navigationFacade.setIsSidebarExpanded(expanded);
  }

  /**
   * Flatten menu items - extracts all nested items to top level
   * Parent items with children are replaced by their children
   */
  private flattenMenuItems(items: MenuItem[]): MenuItem[] {
    const result: MenuItem[] = [];

    for (const item of items) {
      if (item.items && item.items.length > 0) {
        // If item has children, add the children instead of the parent
        result.push(...this.flattenMenuItems(item.items));
      } else {
        // Add items that have a valid href (not just '#')
        if (item.href && item.href !== '#') {
          result.push(item);
        }
      }
    }

    return result;
  }

  /**
   * Handle logo/home click — stay within shop context when on a shop route.
   */
  onLogoClick(): void {
    this.router.navigate([this.isShopRoute() ? '/shop' : '/']);
  }

  /**
   * Handle user profile menu click
   */
  onProfileClick(): void {
    this.showProfileDropdown.update((show) => !show);
  }

  /**
   * Close profile dropdown
   */
  closeProfileDropdown(): void {
    this.showProfileDropdown.set(false);
  }

  /**
   * Navigate to settings
   */
  onSettings(): void {
    this.closeProfileDropdown();
    this.router.navigate(['/settings']);
  }

  onPresetChange(event: CustomEvent<string> | Event): void {
    if (!this.featureVisibility.canUseLocalOverrides) return;
    const presetId = extractModusValue(event);
    if (!presetId) return;
    this.featureVisibility.setActivePreset(presetId as 'internal-all' | 'may26-shareout' | 'developer-default');
  }

  onResetVisibilityOverrides(): void {
    if (!this.featureVisibility.canUseLocalOverrides) return;
    this.featureVisibility.resetToEnvironmentDefaults();
  }

  /**
   * Handle logout
   */
  onLogout(): void {
    this.closeProfileDropdown();
    this.authFacade.logout();
  }

  onToggleWorkerSwitcher(): void {
    if (this.shopSession.showSwitcherOverlay()) {
      this.shopSession.closeWorkerSwitcher();
    } else {
      this.shopSession.openWorkerSwitcher();
    }
  }

  /**
   * Handle direct click on menu item
   */
  onMenuItemClick(event: Event, item: MenuItem): void {
    // Prevent event from bubbling
    event.stopPropagation();

    // Navigate to the item's route
    if (item.href && item.href !== '#') {
      this.router.navigate([item.href]);
    }

    // Close nav after navigation on mobile view
    if (this.isMobileView()) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
  }

  /**
   * Handle click on main content - collapses sidenav when expanded
   */
  onMainContentClick(): void {
    if (this.sideNavExpanded()) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
  }

  /**
   * Check if a navigation item is active (including child routes)
   * For example, /projects/:id should keep the /projects tab active
   */
  isLinkActive(href: string): boolean {
    if (!href || href === '#') return false;

    const currentPath = this.router.url.split('?')[0].replace(/\/$/, '');
    const normalizedHref = href.replace(/\/$/, '');

    // Special handling for root route "/" to prevent it from matching everything
    if (normalizedHref === '' || normalizedHref === '/home') {
      return currentPath === '' || currentPath === '/' || currentPath === '/home';
    }

    // Exact match or child route match (e.g. /projects matches /projects/123)
    return currentPath === normalizedHref || currentPath.startsWith(normalizedHref + '/');
  }

  /**
   * Map SVG icon names to Modus icon names, or return the icon name if it's already a Modus icon
   */
  private getModusIconName(svgIcon?: string): string {
    if (!svgIcon) return 'dashboard';

    // If it's already a Modus icon name (no .svg extension), return it directly
    if (!svgIcon.endsWith('.svg')) {
      return svgIcon;
    }

    // Otherwise, map SVG file names to Modus icon names
    const iconMap: Record<string, string> = {
      'home.svg': 'home',
      'icon-project.svg': 'folder_project',
      'component.svg': 'component',
      'gears.svg': 'gears',
      'bar_graph.svg': 'bar_graph',
      'table.svg': 'table',
      'settings.svg': 'settings',
      'help.svg': 'help',
      'dashboard.svg': 'dashboard',
      'view_in_ar.svg': 'cube',
      'labs.svg': 'labs',
    };

    return iconMap[svgIcon] || 'circle';
  }
}
