import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, signal, HostListener, computed } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationStateService } from '../module-services/navigation-state.service';
import { Subject } from 'rxjs';

// Modus 2.0 Components
import {
  ModusWcNavbar,
  ModusWcSideNavigation,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcIcon
} from '@trimble-oss/moduswebcomponents-angular';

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
    ModusWcNavbar,
    ModusWcSideNavigation,
    ModusWcMenu,
    ModusWcMenuItem,
    ModusWcIcon
  ],
  templateUrl: './fabui-layout.component.html',
  styleUrls: ['./fabui-layout.component.scss']
})
export class FabuiLayoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Responsive state
  isMobileView = signal(false);
  private isMediumView = false;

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
  
  // Profile dropdown state (kept for compatibility)
  showProfileDropdown = signal(false);

  // Modus Navbar configuration
  userCard = computed(() => ({
    name: this.userName(),
    email: '',
    avatarSrc: undefined
  }));

  navbarVisibility = {
    mainMenu: true,
    user: true,
    apps: false,
    notifications: false,
    search: false,
    searchInput: false,
    help: false,
    ai: false
  };

  constructor(
    private navigationFacade: NavigationFacade,
    private authFacade: MepAuthenticateFacade,
    private navStateService: NavigationStateService,
    private router: Router
  ) {
    // Subscribe to user name
    this.authFacade.userName$
      .pipe(takeUntilDestroyed())
      .subscribe(name => {
        this.userName.set(name || 'User');
        // Generate initials from name
        const initials = name
          ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
          : 'U';
        this.userInitials.set(initials);
      });

    // Subscribe to sidebar expanded state
    this.navigationFacade.isSidebarExpanded$
      .pipe(takeUntilDestroyed())
      .subscribe(expanded => {
        this.sideNavExpanded.set(expanded);
      });

    // Subscribe to menu options - now separate top and bottom menus
    this.navStateService.menuOptions$
      .pipe(takeUntilDestroyed())
      .subscribe(menuOptions => {
        // Transform menu format for Modus 1.0 side navigation with sub-menus
        const transformMenuItem = (item: any): MenuItem => ({
            id: item.id,
            label: item.text,
            href: item.items && item.items.length > 0 ? '#' : (item.link || '#'),
          icon: this.getModusIconName(item.icon),
          items: item.items && item.items.length > 0
            ? item.items.map((subItem: any) => transformMenuItem(subItem))
            : undefined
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
   * Check screen size and auto-collapse nav on mobile/tablet
   * Tablet view collapses by default but can be expanded via hamburger menu
   */
  private checkScreenSize(): void {
    const wasMobile = this.isMobileView();
    const wasMedium = this.isMediumView;
    const width = window.innerWidth;
    
    this.isMobileView.set(width <= 768);
    this.isMediumView = width > 768 && width <= 1200;
    
    // Auto-collapse when switching to mobile view
    if (!wasMobile && this.isMobileView()) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
    // Auto-collapse when switching to medium (tablet) view (default collapsed, but can be expanded)
    else if (!wasMedium && this.isMediumView) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
    // Auto-expand when switching to desktop view (>1200px)
    else if ((wasMobile || wasMedium) && !this.isMobileView() && !this.isMediumView) {
      this.sideNavExpanded.set(true);
      this.navigationFacade.setIsSidebarExpanded(true);
    }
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
    this.showProfileDropdown.update(show => !show);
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
   * Handle menu item selection (from modus-wc-menu-item)
   */
  onSelectMenu(item: MenuItem): void {
    if (item.href && item.href !== '#') {
      this.router.navigate([item.href]);
    }
    
    // Close nav on mobile after navigation
    if (this.isMobileView()) {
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
    
    const currentUrl = this.router.url;
    
    // Special handling for root route "/" to prevent it from matching everything
    if (href === '/' || href === '/home') {
      // Only match exactly / or /home (with optional query params)
      const urlWithoutQuery = currentUrl.split('?')[0];
      return urlWithoutQuery === '/' || urlWithoutQuery === '/home';
    }
    
    // Exact match
    if (currentUrl === href) return true;
    
    // Child route match: /projects should be active for /projects/123
    // Remove trailing slashes for comparison
    const normalizedHref = href.replace(/\/$/, '');
    const normalizedUrl = currentUrl.split('?')[0].replace(/\/$/, ''); // Remove query params and trailing slash
    
    // Check if current URL starts with the href (child route)
    return normalizedUrl.startsWith(normalizedHref + '/');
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

