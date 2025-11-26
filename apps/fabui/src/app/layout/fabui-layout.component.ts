import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, signal, HostListener } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationStateService } from '../module-services/navigation-state.service';
import { Subject } from 'rxjs';

/**
 * FAB UI-specific layout component with Modus 2.0 styled navigation
 * This component replaces the shared mep-layout for FAB UI only
 */
@Component({
  selector: 'fabui-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './fabui-layout.component.html',
  styleUrls: ['./fabui-layout.component.scss']
})
export class FabuiLayoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private isMobileView = false;
  private isMediumView = false;

  // Navigation state signals
  sideNavExpanded = signal(true);
  userName = signal('');
  userInitials = signal('');
  
  // Menu items for side navigation
  menuItems = signal<any[]>([]);
  
  // Profile dropdown state
  showProfileDropdown = signal(false);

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

    // Subscribe to menu options
    this.navStateService.menuOptions$
      .pipe(takeUntilDestroyed())
      .subscribe(menuOptions => {
        // Transform menu format for Modus 2.0 side navigation
        const items = [
          ...menuOptions.menuTop.map(item => ({
            id: item.id,
            label: item.text,
            href: item.link || '#',
            icon: this.getModusIconName(item.icon)
          })),
          ...menuOptions.menuBottom.map(item => ({
            id: item.id,
            label: item.text,
            href: item.link || '#',
            icon: this.getModusIconName(item.icon)
          }))
        ];
        this.menuItems.set(items);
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
    const wasMobile = this.isMobileView;
    const wasMedium = this.isMediumView;
    const width = window.innerWidth;
    
    this.isMobileView = width <= 768;
    this.isMediumView = width > 768 && width <= 1200;
    
    // Auto-collapse when switching to mobile view
    if (!wasMobile && this.isMobileView) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
    // Auto-collapse when switching to medium (tablet) view (default collapsed, but can be expanded)
    else if (!wasMedium && this.isMediumView) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
    // Auto-expand when switching to desktop view (>1200px)
    else if ((wasMobile || wasMedium) && !this.isMobileView && !this.isMediumView) {
      this.sideNavExpanded.set(true);
      this.navigationFacade.setIsSidebarExpanded(true);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Handle hamburger menu click
   */
  onHamburgerClick(): void {
    const newExpandedState = !this.sideNavExpanded();
    this.sideNavExpanded.set(newExpandedState);
    this.navigationFacade.setIsSidebarExpanded(newExpandedState);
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
    // TODO: Navigate to settings when route exists
  }

  /**
   * Handle logout
   */
  onLogout(): void {
    this.closeProfileDropdown();
    this.authFacade.logout();
  }

  /**
   * Handle side navigation item click
   */
  onNavItemClick(item: any): void {
    if (item.href && item.href !== '#') {
      this.router.navigate([item.href]);
    }
    
    // Close nav on mobile after navigation
    if (this.isMobileView) {
      this.sideNavExpanded.set(false);
      this.navigationFacade.setIsSidebarExpanded(false);
    }
  }
  
  /**
   * Handle mobile backdrop click to close nav
   */
  onMobileBackdropClick(): void {
    if (this.isMobileView) {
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
   * Map SVG icon names to Modus icon names
   */
  private getModusIconName(svgIcon?: string): string {
    if (!svgIcon) return 'dashboard';
    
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

