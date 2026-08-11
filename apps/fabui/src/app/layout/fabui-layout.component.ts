import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, OnDestroy, OnInit, signal, ChangeDetectionStrategy } from '@angular/core';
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
import { ApiMessagesAlertComponent, ApiMessagesModalComponent } from '@hcworkspace/fabui/shared/api-messages/feature';
import { AiAssistantButtonComponent, AiAssistantPanelComponent } from '@hcworkspace/fabui/ai-assistant/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoModule } from '@jsverse/transloco';
import { EMPTY, filter, finalize, map, merge, of, shareReplay, Subject, switchMap, take, timer } from 'rxjs';
import { LayoutMenuFacade } from '../+state/layout-menu.facade';
import { environment } from '../../environments/environment';
import { NavigationStateService } from '../module-services/navigation-state.service';
import { isNavLinkActive } from './navigation-helpers';

interface MenuItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  items?: MenuItem[];
}

const APPLICATION_SETTINGS_STORAGE_KEY = 'applicationSettings';
const FABUI_SESSION_STORAGE_KEY = 'fabui_session_token';
const RETURN_URL_STORAGE_KEY = 'fabui.returnUrl';
const FABUI_SESSION_TOKEN_HANDOFF_STORAGE_KEY = 'fabui_session_token_handoff';
const MEP_AUTHENTICATE_LOCAL_STORAGE_KEY = 'mepauthenticate';

/**
 * FAB UI-specific layout component with custom navigation
 * Supports both top menu and bottom menu with expandable sub-menus
 */
@Component({
  selector: 'fabui-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    ApiMessagesModalComponent,
    ApiMessagesAlertComponent,
    AiAssistantButtonComponent,
    AiAssistantPanelComponent,
  ],
  templateUrl: './fabui-layout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./fabui-layout.component.scss'],
})
export class FabuiLayoutComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private static readonly LOGOUT_FALLBACK_TIMEOUT_MS = 5000;

  private readonly navigationFacade = inject(NavigationFacade);
  private readonly authFacade = inject(MepAuthenticateFacade);
  private readonly navStateService = inject(NavigationStateService);
  readonly layoutMenuFacade = inject(LayoutMenuFacade);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  // Responsive state
  isMobileView = signal(false);
  private isMediumView = false;

  // Navigation state signals
  sideNavExpanded = signal(true);
  userName = signal('');
  userInitials = signal('');

  // Separate top and bottom menu items
  topMenuItems = signal<MenuItem[]>([]);
  bottomMenuItems = signal<MenuItem[]>([]);

  // Sub-menu expansion state
  expandedMenuId = signal<string | null>(null);

  // Profile dropdown state
  showProfileDropdown = signal(false);

  // Route loading state
  routeLoading = signal(false);

  constructor() {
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

    // Track route loading state — debounced start (150ms) + minimum visible time (500ms)
    const navStart$ = this.router.events.pipe(filter((e) => e instanceof NavigationStart));
    const navEnd$ = this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError)
    );

    navStart$
      .pipe(
        switchMap(() => {
          // Eagerly subscribe to navEnd$ now so the event isn't missed during the 150ms debounce window
          const end$ = navEnd$.pipe(take(1), shareReplay({ bufferSize: 1, refCount: false }));
          const eagerSub = end$.subscribe();

          return timer(150).pipe(
            switchMap(() => {
              if (eagerSub.closed) return EMPTY; // nav finished before debounce — skip indicator
              const shownAt = Date.now();
              return merge(
                of(true),
                end$.pipe(
                  switchMap(() => timer(Math.max(0, 500 - (Date.now() - shownAt)))),
                  map(() => false)
                )
              );
            }),
            finalize(() => {
              eagerSub.unsubscribe();
              this.routeLoading.set(false); // reset if chain is canceled by a new navigation
            })
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe((loading) => this.routeLoading.set(loading));

    // Subscribe to menu options - now separate top and bottom menus
    this.navStateService.menuOptions$.pipe(takeUntilDestroyed()).subscribe((menuOptions) => {
      // Transform menu format for Modus 1.0 side navigation with sub-menus
      const transformMenuItem = (item: any): MenuItem => ({
        id: item.id,
        label: item.text,
        href: item.link || '#',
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
   * Toggle sub-menu expansion
   */
  toggleSubMenu(item: MenuItem): void {
    if (item.items && item.items.length > 0) {
      // Toggle the sub-menu
      if (this.expandedMenuId() === item.id) {
        this.expandedMenuId.set(null);
      } else {
        this.expandedMenuId.set(item.id);
      }
    } else {
      // No sub-menu, navigate directly
      this.onSelectMenu(item);
    }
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
    this.clearFabuiAuthPersistence();

    this.authFacade.sessionToken$.pipe(take(1)).subscribe((sessionToken) => {
      const idToken = sessionToken?.idToken as string | undefined;

      // Guard against shared logout flow stalls that can leave users on /logout indefinitely
      window.setTimeout(() => {
        if (window.location.pathname.includes('/logout')) {
          window.location.href = this.buildLogoutUrl(idToken);
        }
      }, FabuiLayoutComponent.LOGOUT_FALLBACK_TIMEOUT_MS);

      if (sessionToken?.uuid) {
        this.authFacade.logout();
        return;
      }

      window.location.href = this.buildLogoutUrl(idToken);
    });
  }

  private buildLogoutUrl(idToken?: string): string {
    const params = new URLSearchParams({
      post_logout_redirect_uri: environment.redirectUrl,
    });

    if (idToken) {
      params.set('id_token_hint', idToken);
    }

    return `${environment.logoutUrl}?${params.toString()}`;
  }

  private clearFabuiAuthPersistence(): void {
    sessionStorage.removeItem(APPLICATION_SETTINGS_STORAGE_KEY);
    sessionStorage.removeItem(FABUI_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(RETURN_URL_STORAGE_KEY);
    localStorage.removeItem(FABUI_SESSION_TOKEN_HANDOFF_STORAGE_KEY);
    localStorage.removeItem(MEP_AUTHENTICATE_LOCAL_STORAGE_KEY);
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
   * Check if a menu item or any of its sub-items is active
   */
  isMenuItemActive(item: MenuItem): boolean {
    // Check if the item itself is active
    if (this.isLinkActive(item.href)) {
      return true;
    }

    // Check if any sub-item is active
    if (item.items && item.items.length > 0) {
      return item.items.some((subItem) => this.isMenuItemActive(subItem));
    }

    return false;
  }

  /**
   * Check if a navigation item is active (including child routes)
   * For example, /projects/:id should keep the /projects tab active
   */
  isLinkActive(href: string): boolean {
    return isNavLinkActive(this.router.url, href);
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
