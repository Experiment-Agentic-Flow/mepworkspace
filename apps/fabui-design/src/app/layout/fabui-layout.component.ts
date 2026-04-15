import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal, HostListener, computed } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { filter, map, Subject } from 'rxjs';
import { LayoutMenuFacade } from '../+state/layout-menu.facade';
import { NavigationStateService } from '../module-services/navigation-state.service';

// Modus 2.0 Components
import {
  ModusWcNavbarComponent,
  ModusWcSideNavigationComponent,
  ModusWcMenuComponent,
  ModusWcMenuItemComponent,
  ModusWcIconComponent,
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
  ],
  templateUrl: './fabui-layout.component.html',
  styleUrls: ['./fabui-layout.component.scss'],
})
export class FabuiLayoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Responsive state - mobile (≤768px) uses overlay, desktop uses push
  isMobileView = signal(false);

  // Navigation state signals
  sideNavExpanded = signal(false);
  userName = signal('');
  userInitials = signal('');

  // Separate top and bottom menu items
  topMenuItems = signal<MenuItem[]>([]);
  bottomMenuItems = signal<MenuItem[]>([]);

  // Flattened menu items (all items at same level, no nesting)
  flattenedTopMenuItems = computed(() => this.flattenMenuItems(this.topMenuItems()));
  flattenedBottomMenuItems = computed(() => this.flattenMenuItems(this.bottomMenuItems()));

  readonly layoutMenuFacade = inject(LayoutMenuFacade);

  // Profile dropdown state (kept for compatibility)
  showProfileDropdown = signal(false);

  // Modus Navbar configuration
  userCard = computed(() => ({
    name: this.userName(),
    email: '',
    avatarSrc: undefined,
  }));

  navbarVisibility = {
    mainMenu: true,
    user: true,
    apps: false,
    notifications: true,
    search: false,
    searchInput: false,
    help: false,
    ai: false,
  };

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
    // Subscribe to user name
    this.authFacade.userName$.pipe(takeUntilDestroyed()).subscribe((name) => {
      this.userName.set(name || 'User');
      // Generate initials from name
      const initials = name
        ? name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
        : 'U';
      this.userInitials.set(initials);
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
    // Check initial screen size and set mobile view
    this.checkScreenSize();
  }

  /**
   * Listen for window resize events to detect mobile/desktop transitions
   */
  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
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
    this.destroy$.next();
    this.destroy$.complete();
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
   * Handle logo/home click
   */
  onLogoClick(): void {
    this.router.navigate(['/']);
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

  /**
   * Handle logout
   */
  onLogout(): void {
    this.closeProfileDropdown();
    this.authFacade.logout();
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
