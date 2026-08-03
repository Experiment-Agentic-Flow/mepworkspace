import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BehaviorSubject, Subject } from 'rxjs';
import { LayoutMenuFacade } from '../+state/layout-menu.facade';
import { environment } from '../../environments/environment';
import { NavigationStateService } from '../module-services/navigation-state.service';
import { FabuiLayoutComponent } from './fabui-layout.component';

jest.mock('@hcworkspace/fabui/shared/api-messages/feature', () => {
  @Component({
    standalone: true,
    selector: 'fabui-api-messages-modal',
    template: '',
  })
  class ApiMessagesModalComponent {}

  @Component({
    standalone: true,
    selector: 'fabui-api-messages-alert',
    template: '',
  })
  class ApiMessagesAlertComponent {}

  return { ApiMessagesModalComponent, ApiMessagesAlertComponent };
});

jest.mock('@hcworkspace/fabui/ai-assistant/feature', () => {
  @Component({
    standalone: true,
    selector: 'fabui-ai-assistant-button',
    template: '',
  })
  class AiAssistantButtonComponent {}

  @Component({
    standalone: true,
    selector: 'fabui-ai-assistant-panel',
    template: '',
  })
  class AiAssistantPanelComponent {}

  return { AiAssistantButtonComponent, AiAssistantPanelComponent };
});

describe('FabuiLayoutComponent', () => {
  let fixture: ComponentFixture<FabuiLayoutComponent>;
  let component: FabuiLayoutComponent;

  let routerEvents$: Subject<NavigationEnd>;
  let sideNavExpanded$: BehaviorSubject<boolean>;
  let userName$: BehaviorSubject<string | null>;
  let sessionToken$: BehaviorSubject<any>;
  let menuOptions$: BehaviorSubject<any>;

  let mockRouter: jest.Mocked<Router> & { url: string; events: any };
  let mockNavigationFacade: { isSidebarExpanded$: any; setIsSidebarExpanded: jest.Mock };
  let mockAuthFacade: { userName$: any; sessionToken$: any; logout: jest.Mock };
  let mockLayoutMenuFacade: {
    isSideBarVisible: ReturnType<typeof signal<boolean>>;
    setLayoutMenuVisibility: jest.Mock;
  };
  let mockNavigationStateService: { menuOptions$: any };
  let mockActivatedRoute: any;

  const setWindowWidth = (width: number): void => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: width,
    });
  };

  beforeEach(async () => {
    setWindowWidth(1400);

    routerEvents$ = new Subject<NavigationEnd>();
    sideNavExpanded$ = new BehaviorSubject<boolean>(true);
    userName$ = new BehaviorSubject<string | null>('Jane Doe');
    sessionToken$ = new BehaviorSubject<any>({ uuid: 'session-1', idToken: 'id-token-1' });
    menuOptions$ = new BehaviorSubject({
      menuTop: [
        {
          id: 'home',
          text: 'Home',
          link: '/home',
          icon: 'home.svg',
          items: [],
        },
        {
          id: 'projects',
          text: 'Projects',
          link: '/projects',
          icon: 'folder_project',
          items: [
            {
              id: 'child-1',
              text: 'Child',
              link: '/projects/123',
              icon: 'component.svg',
              items: [],
            },
          ],
        },
      ],
      menuBottom: [
        {
          id: 'help',
          text: 'Help',
          link: '/help',
          icon: 'help.svg',
          items: [],
        },
      ],
    });

    mockRouter = {
      url: '/home',
      events: routerEvents$.asObservable(),
      navigate: jest.fn<(...args: any[]) => Promise<boolean>>().mockResolvedValue(true),
      navigateByUrl: jest.fn<(...args: any[]) => Promise<boolean>>().mockResolvedValue(true),
    } as any;

    mockNavigationFacade = {
      isSidebarExpanded$: sideNavExpanded$.asObservable(),
      setIsSidebarExpanded: jest.fn(),
    };

    mockAuthFacade = {
      userName$: userName$.asObservable(),
      sessionToken$: sessionToken$.asObservable(),
      logout: jest.fn(),
    };

    mockLayoutMenuFacade = {
      isSideBarVisible: signal(false),
      setLayoutMenuVisibility: jest.fn(),
    };

    mockNavigationStateService = {
      menuOptions$: menuOptions$.asObservable(),
    };

    mockActivatedRoute = {
      firstChild: {
        snapshot: {
          data: { isSidebarShown: true },
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [FabuiLayoutComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: NavigationFacade, useValue: mockNavigationFacade },
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
        { provide: LayoutMenuFacade, useValue: mockLayoutMenuFacade },
        { provide: NavigationStateService, useValue: mockNavigationStateService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    })
      .overrideComponent(FabuiLayoutComponent, {
        set: { template: '<div></div>', imports: [] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(FabuiLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    routerEvents$.complete();
    sideNavExpanded$.complete();
    userName$.complete();
    sessionToken$.complete();
    menuOptions$.complete();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should derive user name and initials from auth facade', () => {
    expect(component.userName()).toBe('Jane Doe');
    expect(component.userInitials()).toBe('JD');

    userName$.next('Sam');
    expect(component.userInitials()).toBe('S');

    userName$.next(null);
    expect(component.userName()).toBe('User');
    expect(component.userInitials()).toBe('U');
  });

  it('should transform menu options into top and bottom menu signals', () => {
    const topItems = component.topMenuItems();
    const bottomItems = component.bottomMenuItems();

    expect(topItems.length).toBe(2);
    expect(topItems[0].id).toBe('home');
    expect(topItems[0].icon).toBe('home');
    expect(topItems[0].href).toBe('/home');
    expect(topItems[1].id).toBe('projects');
    expect(topItems[1].icon).toBe('folder_project');
    expect(topItems[1].href).toBe('/projects');
    expect(topItems[1].items?.[0].id).toBe('child-1');
    expect(topItems[1].items?.[0].icon).toBe('component');
    expect(topItems[1].items?.[0].href).toBe('/projects/123');

    expect(bottomItems.length).toBe(1);
    expect(bottomItems[0].id).toBe('help');
    expect(bottomItems[0].icon).toBe('help');
    expect(bottomItems[0].href).toBe('/help');
  });

  it('should update sidebar state from facade stream', () => {
    expect(component.sideNavExpanded()).toBe(true);
    sideNavExpanded$.next(false);
    expect(component.sideNavExpanded()).toBe(false);
  });

  it('should toggle sidebar from hamburger click and notify facade', () => {
    component.sideNavExpanded.set(true);
    component.onHamburgerClick();

    expect(component.sideNavExpanded()).toBe(false);
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(false);
  });

  it('should close mobile nav on backdrop click and notify facade', () => {
    component.sideNavExpanded.set(true);

    component.onMobileBackdropClick();

    expect(component.sideNavExpanded()).toBe(false);
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(false);
  });

  it('should toggle sub menu when item has children', () => {
    const itemWithChildren = {
      id: 'projects',
      label: 'Projects',
      href: '/projects',
      icon: 'folder_project',
      items: [{ id: 'child-1', label: 'Child', href: '/projects/123', icon: 'component' }],
    };

    component.toggleSubMenu(itemWithChildren as any);
    expect(component.expandedMenuId()).toBe('projects');

    component.toggleSubMenu(itemWithChildren as any);
    expect(component.expandedMenuId()).toBeNull();
  });

  it('should navigate directly for menu item without children', () => {
    const onSelectMenuSpy = jest.spyOn(component, 'onSelectMenu');
    const leafItem = { id: 'home', label: 'Home', href: '/home', icon: 'home' };

    component.toggleSubMenu(leafItem as any);

    expect(onSelectMenuSpy).toHaveBeenCalledWith(leafItem);
  });

  it('should treat an item with empty children as a direct navigation target', () => {
    const onSelectMenuSpy = jest.spyOn(component, 'onSelectMenu');
    const item = { id: 'empty', label: 'Empty', href: '/empty', icon: 'circle', items: [] };

    component.toggleSubMenu(item as any);

    expect(onSelectMenuSpy).toHaveBeenCalledWith(item);
  });

  it('should handle logo click and profile actions', () => {
    component.onLogoClick();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);

    expect(component.showProfileDropdown()).toBe(false);
    component.onProfileClick();
    expect(component.showProfileDropdown()).toBe(true);
  });

  it('should call facade logout when session token has a uuid', () => {
    jest.useFakeTimers();
    const setTimeoutSpy = jest.spyOn(window, 'setTimeout');

    component.showProfileDropdown.set(true);
    sessionStorage.setItem('applicationSettings', 'x');
    sessionStorage.setItem('fabui_session_token', 'y');
    localStorage.setItem('fabui_session_token_handoff', 'z');
    localStorage.setItem('mepauthenticate', 'w');
    sessionToken$.next({ uuid: 'session-2', idToken: 'id-token-2' });

    component.onLogout();

    expect(component.showProfileDropdown()).toBe(false);
    expect(mockAuthFacade.logout).toHaveBeenCalled();
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 5000);
    expect(sessionStorage.getItem('applicationSettings')).toBeFalsy();
    expect(sessionStorage.getItem('fabui_session_token')).toBeFalsy();
    expect(localStorage.getItem('fabui_session_token_handoff')).toBeFalsy();
    expect(localStorage.getItem('mepauthenticate')).toBeFalsy();

    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should build logout url with id_token_hint when id token exists', () => {
    const logoutUrl = (component as any).buildLogoutUrl('id-token-123');

    expect(logoutUrl.startsWith(`${environment.logoutUrl}?`)).toBe(true);
    expect(decodeURIComponent(logoutUrl)).toContain(`post_logout_redirect_uri=${environment.redirectUrl}`);
    expect(logoutUrl).toContain('id_token_hint=id-token-123');
  });

  it('should build logout url without id_token_hint when id token is missing', () => {
    const logoutUrl = (component as any).buildLogoutUrl(undefined);

    expect(logoutUrl.startsWith(`${environment.logoutUrl}?`)).toBe(true);
    expect(decodeURIComponent(logoutUrl)).toContain(`post_logout_redirect_uri=${environment.redirectUrl}`);
    expect(logoutUrl).not.toContain('id_token_hint=');
  });

  it('should close profile dropdown on settings click', () => {
    component.showProfileDropdown.set(true);

    component.onSettings();

    expect(component.showProfileDropdown()).toBe(false);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/settings']);
  });

  it('should navigate on select menu and collapse nav in mobile view', () => {
    component.isMobileView.set(true);
    component.sideNavExpanded.set(true);

    component.onSelectMenu({ id: 'projects', label: 'Projects', href: '/projects', icon: 'folder_project' } as any);

    expect(mockRouter.navigate).toHaveBeenCalledWith(['/projects']);
    expect(component.sideNavExpanded()).toBe(false);
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(false);
  });

  it('should not navigate for placeholder links and should keep desktop nav open', () => {
    component.isMobileView.set(false);
    component.sideNavExpanded.set(true);

    component.onSelectMenu({ id: 'placeholder', label: 'Placeholder', href: '#', icon: 'circle' } as any);

    expect(mockRouter.navigate).not.toHaveBeenCalledWith(['#']);
    expect(component.sideNavExpanded()).toBe(true);
  });

  it('should report active menu items recursively for nested children', () => {
    mockRouter.url = '/projects/123?tab=details';
    const item = {
      id: 'projects',
      label: 'Projects',
      href: '/projects',
      icon: 'folder_project',
      items: [{ id: 'child-1', label: 'Child', href: '/projects/123', icon: 'component' }],
    };

    expect(component.isMenuItemActive(item as any)).toBe(true);
    expect(component.isLinkActive('/projects')).toBe(true);
    expect(component.isLinkActive('/home')).toBe(false);
  });

  it('should return false for non-active menu trees and placeholder links', () => {
    mockRouter.url = '/unrelated';
    const item = {
      id: 'projects',
      label: 'Projects',
      href: '/projects',
      icon: 'folder_project',
      items: [{ id: 'child-1', label: 'Child', href: '/projects/123', icon: 'component' }],
    };

    expect(component.isMenuItemActive(item as any)).toBe(false);
    expect(component.isLinkActive('#')).toBe(false);
  });

  it('should map default and fallback icons when transforming menu options', () => {
    menuOptions$.next({
      menuTop: [
        { id: 'no-icon', text: 'No Icon', link: '/a', items: [] },
        { id: 'unknown-svg', text: 'Unknown', link: '/b', icon: 'unknown.svg', items: [] },
      ],
      menuBottom: [{ id: 'already-modus', text: 'Modus', link: '/c', icon: 'settings', items: [] }],
    });

    expect(component.topMenuItems()[0].icon).toBe('dashboard');
    expect(component.topMenuItems()[1].icon).toBe('circle');
    expect(component.bottomMenuItems()[0].icon).toBe('settings');
  });

  it('should adjust sidebar state based on screen size transitions', () => {
    component.isMobileView.set(false);
    (component as any).isMediumView = false;

    setWindowWidth(700);
    component.onResize();
    expect(component.isMobileView()).toBe(true);
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(false);

    setWindowWidth(1000);
    component.onResize();
    expect(component.isMobileView()).toBe(false);
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(false);

    setWindowWidth(1400);
    component.onResize();
    expect(component.sideNavExpanded()).toBe(true);
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(true);
  });

  it('should forward sidebar visibility from router navigation events to layout menu facade', () => {
    jest.useFakeTimers();

    routerEvents$.next(new NavigationEnd(1, '/home', '/home'));
    jest.runOnlyPendingTimers();
    expect(mockLayoutMenuFacade.setLayoutMenuVisibility).toHaveBeenCalledWith(true);

    mockActivatedRoute.firstChild.snapshot.data.isSidebarShown = false;
    routerEvents$.next(new NavigationEnd(2, '/login', '/login'));
    jest.runOnlyPendingTimers();
    expect(mockLayoutMenuFacade.setLayoutMenuVisibility).toHaveBeenNthCalledWith(2, false);

    jest.useRealTimers();
  });

  describe('AI assistant wiring', () => {
    const createAiWiringFixture = async (): Promise<void> => {
      jest.useRealTimers();
      if (fixture) {
        fixture.destroy();
      }
      TestBed.resetTestingModule();

      await TestBed.configureTestingModule({
        imports: [FabuiLayoutComponent],
        providers: [
          { provide: Router, useValue: mockRouter },
          { provide: NavigationFacade, useValue: mockNavigationFacade },
          { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
          { provide: LayoutMenuFacade, useValue: mockLayoutMenuFacade },
          { provide: NavigationStateService, useValue: mockNavigationStateService },
          { provide: ActivatedRoute, useValue: mockActivatedRoute },
        ],
      })
        .overrideComponent(FabuiLayoutComponent, {
          set: {
            template: `
              <div class="navbar-right">
                @if (layoutMenuFacade.isSideBarVisible()) {
                  <fabui-ai-assistant-button />
                }
              </div>
              <fabui-ai-assistant-panel />
            `,
          },
        })
        .compileComponents();

      fixture = TestBed.createComponent(FabuiLayoutComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    it('should not render AI assistant button when sidebar is hidden', async () => {
      mockLayoutMenuFacade.isSideBarVisible = signal(false);
      await createAiWiringFixture();

      expect(fixture.debugElement.query(By.css('fabui-ai-assistant-button'))).toBeNull();
    });

    it('should render AI assistant button when sidebar is visible', async () => {
      mockLayoutMenuFacade.isSideBarVisible = signal(true);
      await createAiWiringFixture();

      expect(fixture.debugElement.query(By.css('fabui-ai-assistant-button'))).toBeTruthy();
    });

    it('should keep AI assistant panel mounted when sidebar is hidden', async () => {
      mockLayoutMenuFacade.isSideBarVisible = signal(false);
      await createAiWiringFixture();

      expect(fixture.debugElement.query(By.css('fabui-ai-assistant-panel'))).toBeTruthy();
    });

    it('should keep AI assistant panel mounted when sidebar is visible', async () => {
      mockLayoutMenuFacade.isSideBarVisible = signal(true);
      await createAiWiringFixture();

      expect(fixture.debugElement.query(By.css('fabui-ai-assistant-panel'))).toBeTruthy();
    });
  });
});
