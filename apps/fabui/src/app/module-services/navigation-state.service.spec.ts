import { TestBed } from '@angular/core/testing';
import { NavigationStateService } from './navigation-state.service';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { BehaviorSubject, of } from 'rxjs';
import { first } from 'rxjs/operators';

describe('NavigationStateService', () => {
  let service: NavigationStateService;
  let mockNavigationFacade: any;
  let mockMepAuthenticateFacade: any;

  beforeEach(() => {
    mockNavigationFacade = {
      menuType$: new BehaviorSubject<string>('standard'),
      setMenuType: jest.fn()
    };

    mockMepAuthenticateFacade = {
      isAuthenticated$: new BehaviorSubject<boolean>(true),
      userName$: new BehaviorSubject<string>('Test User'),
      logout: jest.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        { provide: NavigationFacade, useValue: mockNavigationFacade },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade }
      ]
    });
    
    service = TestBed.inject(NavigationStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose isAuthenticated stream from authentication facade', (done) => {
    service.isAuthenticated$.pipe(first()).subscribe(isAuthenticated => {
      expect(isAuthenticated).toBe(true);
      done();
    });
  });

  it('should expose userName stream from authentication facade', (done) => {
    service.userName$.pipe(first()).subscribe(userName => {
      expect(userName).toBe('Test User');
      done();
    });
  });
  it('should return header icon path', () => {
    expect(service.getHeaderIcon()).toBe('../assets/images/application-logo.svg');
  });

  it('should provide correct header icon path', () => {
    const iconPath = service.getHeaderIcon();
    expect(iconPath).toBe('../assets/images/application-logo.svg');
  });

  it('should provide menu options with top and bottom sections', (done) => {
    service.menuOptions$.pipe(first()).subscribe(options => {
      expect(options.menuTop.length).toBeGreaterThan(0);
      expect(options.menuBottom.length).toBeGreaterThan(0);
      done();
    });
  });
  it('should trigger logout when signing out', () => {
    service.logout();
    expect(mockMepAuthenticateFacade.logout).toHaveBeenCalled();
  });
  it('should create home menu item in top menu', (done) => {
    service.menuOptions$.pipe(first()).subscribe(options => {
      const homeItem = options.menuTop.find(item => item.id === 'home');
      expect(homeItem).toBeTruthy();
      expect(homeItem?.text).toBe('Home');
      expect(homeItem?.link).toBe('/');
      expect(homeItem?.icon).toBe('home');
      done();
    });
  });

  it('should create projects menu item in top menu', (done) => {
    service.menuOptions$.pipe(first()).subscribe(options => {
      const projectsItem = options.menuTop.find(item => item.id === 'projects');
      expect(projectsItem).toBeTruthy();
      expect(projectsItem?.text).toBe('Projects');
      expect(projectsItem?.link).toBe('/projects');
      expect(projectsItem?.icon).toBe('projects');
      done();
    });
  });

  it('should create settings menu item in bottom menu', (done) => {
    service.menuOptions$.pipe(first()).subscribe(options => {
      const settingsItem = options.menuBottom.find(item => item.id === 'settings');
      expect(settingsItem).toBeTruthy();
      expect(settingsItem?.text).toBe('Settings');
      expect(settingsItem?.link).toBe('/settings');
      expect(settingsItem?.icon).toBe('settings');
      done();
    });
  });

  it('should create logout menu item in bottom menu', (done) => {
    service.menuOptions$.pipe(first()).subscribe(options => {
      const logoutItem = options.menuBottom.find(item => item.id === 'logout');
      expect(logoutItem).toBeTruthy();
      expect(logoutItem?.text).toBe('Logout');
      expect(logoutItem?.link).toBe('#logout');
      expect(logoutItem?.icon).toBe('logout');
      done();
    });
  });

  it('should provide a canSignOut$ observable that emits true', (done) => {
    service.canSignOut$.pipe(first()).subscribe(canSignOut => {
      expect(canSignOut).toBe(true);
      done();
    });
  });

  it('should provide an empty companyName$ observable', (done) => {
    service.companyName$.pipe(first()).subscribe(companyName => {
      expect(companyName).toBe('');
      done();
    });
  });

  it('should provide an empty headerText$ observable', (done) => {
    service.headerText$.pipe(first()).subscribe(headerText => {
      expect(headerText).toBe('');
      done();
    });
  });

  it('should handle menu option selection and display', (done) => {
    // Mock some menu selection
    mockNavigationFacade.menuType$ = new BehaviorSubject('custom');
    
    // Create a new instance to test with the updated mock
    const testService = new NavigationStateService(
      mockMepAuthenticateFacade,
      mockNavigationFacade
    );
    
    // Subscribe to menu options to test dynamic generation
    testService.menuOptions$.pipe(first()).subscribe(options => {
      // Verify basic structure
      expect(options.menuTop).toBeDefined();
      expect(options.menuBottom).toBeDefined();
      done();
    });
  });

  it('should test all menu options are correctly structured', (done) => {
    service.menuOptions$.subscribe(menuOptions => {
      // Test menuTop structure
      expect(menuOptions.menuTop.length).toBe(2);
      expect(menuOptions.menuTop[0].id).toBe('home');
      expect(menuOptions.menuTop[1].id).toBe('projects');
      
      // Test menuBottom structure
      expect(menuOptions.menuBottom.length).toBe(2);
      expect(menuOptions.menuBottom[0].id).toBe('settings');
      expect(menuOptions.menuBottom[1].id).toBe('logout');
      
      done();
    });
  });
  
  it('should test the initialization of all observables', () => {
    // Test that all required observables are initialized
    expect(service.isAuthenticated$).toBeDefined();
    expect(service.canSignOut$).toBeDefined();
    expect(service.userName$).toBeDefined();
    expect(service.companyName$).toBeDefined();
    expect(service.menuOptions$).toBeDefined();
    expect(service.headerText$).toBeDefined();
  });

  it('should handle authentication state changes', (done) => {
    // Initial state is authenticated
    service.isAuthenticated$.pipe(first()).subscribe(isAuth => {
      expect(isAuth).toBe(true);
      
      // Change authentication state
      mockMepAuthenticateFacade.isAuthenticated$.next(false);
      
      // Check the updated state
      service.isAuthenticated$.pipe(first()).subscribe(newAuth => {
        expect(newAuth).toBe(false);
        done();
      });
    });
  });
  
  it('should direct authentication logout to authentication facade', () => {
    const logoutSpy = jest.spyOn(mockMepAuthenticateFacade, 'logout');
    
    // Call service logout method
    service.logout();
    
    // Verify it calls through to the authentication facade
    expect(logoutSpy).toHaveBeenCalledTimes(1);
  });
  
  it('should handle multiple menu configuration changes', () => {
    // Testing that menuOptions$ correctly reacts to menu type changes
    const menuTypeSub = new BehaviorSubject('standard');
    mockNavigationFacade.menuType$ = menuTypeSub;
    
    // Create a new service instance with the updated mock
    const testService = new NavigationStateService(
      mockMepAuthenticateFacade,
      mockNavigationFacade
    );
    
    // Track menu options changes
    const menuOptionsValues: any[] = [];
    const subscription = testService.menuOptions$.subscribe(options => {
      menuOptionsValues.push(options);
    });
    
    // Change the menu type
    menuTypeSub.next('compact');
    menuTypeSub.next('expanded');
    
    // Clean up subscription
    subscription.unsubscribe();
    
    // Verify we got menu options for each menu type change
    expect(menuOptionsValues.length).toBeGreaterThan(1);
  });
});
