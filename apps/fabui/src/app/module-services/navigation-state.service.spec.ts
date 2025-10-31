import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepFeatureConfigService, MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { BehaviorSubject } from 'rxjs';
import { first } from 'rxjs/operators';
import { NavigationStateService } from './navigation-state.service';

const config: MepFeatureConfig = <any>{};

class MockFeatureFlagsApi {
  getFlagStatus = jest.fn();
}

let mockMepFeatureService: MepFeatureService;

describe('NavigationStateService', () => {
  let service: NavigationStateService;
  let mockNavigationFacade: any;
  let mockMepAuthenticateFacade: any;
  let featureFlagsApi: MockFeatureFlagsApi;

  beforeEach(() => {
    mockMepFeatureService = {
      requestFeatureFlags() {
        return new BehaviorSubject<string[]>(['C2F_Repair']);
      },
    };

    mockNavigationFacade = {
      menuType$: new BehaviorSubject<string>('standard'),
      setMenuType: jest.fn(),
      setIsSidebarShown: jest.fn(),
      setIsSidebarExpanded: jest.fn(),
    };

    mockMepAuthenticateFacade = {
      isAuthenticated$: new BehaviorSubject<boolean>(true),
      userName$: new BehaviorSubject<string>('Test User'),
      logout: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        NavigationStateService,
        { provide: NavigationFacade, useValue: mockNavigationFacade },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        { provide: MepFeatureConfigService, useFactory: () => config },
        { provide: FeatureFlagsApi, useClass: MockFeatureFlagsApi },
        { provide: MepFeatureService, useValue: mockMepFeatureService },
      ],
    });

    featureFlagsApi = TestBed.inject(FeatureFlagsApi) as unknown as MockFeatureFlagsApi;
    featureFlagsApi.getFlagStatus.mockReturnValue(() => true);
    service = TestBed.inject(NavigationStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose isAuthenticated stream from authentication facade', (done) => {
    service.isAuthenticated$.pipe(first()).subscribe((isAuthenticated) => {
      expect(isAuthenticated).toBe(true);
      done();
    });
  });

  it('should expose userName stream from authentication facade', (done) => {
    service.userName$.pipe(first()).subscribe((userName) => {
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

  it('should trigger logout when signing out', () => {
    service.logout();
    expect(mockMepAuthenticateFacade.logout).toHaveBeenCalled();
  });

  it('should create home menu item in top menu', (done) => {
    service.menuOptions$.pipe(first()).subscribe((options) => {
      const homeItem = options.menuTop.find((item) => item.id === 'home');
      expect(homeItem).toBeTruthy();
      expect(homeItem?.text).toBe('Home');
      expect(homeItem?.link).toBe('/');
      expect(homeItem?.icon).toBe('home.svg');
      done();
    });
  });

  it('should provide a canSignOut$ observable that emits true', (done) => {
    service.canSignOut$.pipe(first()).subscribe((canSignOut) => {
      expect(canSignOut).toBe(true);
      done();
    });
  });

  it('should provide an empty companyName$ observable', (done) => {
    service.companyName$.pipe(first()).subscribe((companyName) => {
      expect(companyName).toBe('');
      done();
    });
  });

  it('should provide an empty headerText$ observable', (done) => {
    service.headerText$.pipe(first()).subscribe((headerText) => {
      expect(headerText).toBe('');
      done();
    });
  });

  it('should handle menu option selection and display', (done) => {
    // Mock some menu selection
    mockNavigationFacade.menuType$ = new BehaviorSubject('custom');

    // Create a new instance to test with the updated mock
    const mepFeatureService: MepFeatureService = TestBed.inject(MepFeatureService);
    const testService = new NavigationStateService(
      mockMepAuthenticateFacade,
      mockNavigationFacade,
      featureFlagsApi,
      mepFeatureService
    );

    // Subscribe to menu options to test dynamic generation
    testService.menuOptions$.pipe(first()).subscribe((options) => {
      // Verify basic structure
      expect(options.menuTop).toBeDefined();
      expect(options.menuBottom).toBeDefined();
      done();
    });
  });

  it('should test all menu options are correctly structured (with feature flag)', (done) => {
    service.menuOptions$.subscribe((menuOptions) => {
      // Test menuTop structure
      expect(menuOptions.menuTop.length).toBe(6);
      expect(menuOptions.menuTop[0].id).toBe('home');
      expect(menuOptions.menuTop[1].id).toBe('mikeTest1');
      expect(menuOptions.menuTop[1].text).toBe('Simple Component');
      expect(menuOptions.menuTop[2].id).toBe('mikeTest2');

      // Test menuBottom structure
      expect(menuOptions.menuBottom.length).toBe(0);

      done();
    });
  });

  it('should test all menu options are correctly structured (without feature flag)', (done) => {
    mockMepFeatureService.requestFeatureFlags = () => {
      return new BehaviorSubject<string[]>([]);
    };
    const service = new NavigationStateService(
      mockMepAuthenticateFacade,
      mockNavigationFacade,
      featureFlagsApi,
      mockMepFeatureService
    );
    service.menuOptions$.subscribe((menuOptions) => {
      // Test menuTop structure
      expect(menuOptions.menuTop.length).toBe(6);
      expect(menuOptions.menuTop[0].id).toBe('home');
      expect(menuOptions.menuTop[1].id).toBe('mikeTest1');
      expect(menuOptions.menuTop[1].text).toBe('C2F_Repair Feature rqd');
      expect(menuOptions.menuTop[2].id).toBe('mikeTest2');

      // Test menuBottom structure
      expect(menuOptions.menuBottom.length).toBe(0);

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
    service.isAuthenticated$.pipe(first()).subscribe((isAuth) => {
      expect(isAuth).toBe(true);

      // Change authentication state
      mockMepAuthenticateFacade.isAuthenticated$.next(false);

      // Check the updated state
      service.isAuthenticated$.pipe(first()).subscribe((newAuth) => {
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
    const mepFeatureService: MepFeatureService = TestBed.inject(MepFeatureService);
    const testService = new NavigationStateService(
      mockMepAuthenticateFacade,
      mockNavigationFacade,
      featureFlagsApi,
      mepFeatureService
    );

    // Track menu options changes
    const menuOptionsValues: any[] = [];
    const subscription = testService.menuOptions$.subscribe((options) => {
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
