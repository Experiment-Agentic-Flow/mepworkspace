import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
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
    // Component initialization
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
    console.log('Navigate to settings');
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
  }

  /**
   * Map SVG icon names to Modus icon names
   */
  private getModusIconName(svgIcon?: string): string {
    if (!svgIcon) return 'dashboard';
    
    const iconMap: Record<string, string> = {
      'home.svg': 'home',
      'icon-project.svg': 'folder_open',
      'settings.svg': 'settings',
      'help.svg': 'help',
      'dashboard.svg': 'dashboard'
    };

    return iconMap[svgIcon] || 'circle';
  }
}

