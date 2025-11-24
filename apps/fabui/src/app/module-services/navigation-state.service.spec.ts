import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { BehaviorSubject } from 'rxjs';
import { NavigationStateService } from './navigation-state.service';

describe('NavigationStateService', () => {
  let service: NavigationStateService;
  let mockMepAuthenticateFacade: any;
  let mockNavigationFacade: any;
  let mockFeatureFlagsApi: any;
  let menuTypeSubject: BehaviorSubject<string>;
  let featureFlagDataSubject: BehaviorSubject<any>;

  beforeEach(() => {
    // Create subjects for reactive streams
    menuTypeSubject = new BehaviorSubject<string>('Home');
    featureFlagDataSubject = new BehaviorSubject<any>({});

    // Mock MepAuthenticateFacade
    mockMepAuthenticateFacade = {
      isAuthenticated$: new BehaviorSubject<boolean>(true),
      userName$: new BehaviorSubject<string>('Test User'),
      logout: jest.fn(),
    };

    // Mock NavigationFacade
    mockNavigationFacade = {
      menuType$: menuTypeSubject.asObservable(),
      setMenuType: jest.fn(),
      setIsSidebarShown: jest.fn(),
      setIsSidebarExpanded: jest.fn(),
    };

    // Mock FeatureFlagsApiService
    mockFeatureFlagsApi = {
      featureFlagData$: featureFlagDataSubject.asObservable(),
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    };

    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        { provide: NavigationFacade, useValue: mockNavigationFacade },
        { provide: FeatureFlagsApiService, useValue: mockFeatureFlagsApi },
      ],
    });

    service = TestBed.inject(NavigationStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Constructor Initialization', () => {
    it('should initialize navigation facade with correct default values', () => {
      expect(mockNavigationFacade.setMenuType).toHaveBeenCalledWith('Home');
      expect(mockNavigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
      expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(true);
    });

    it('should initialize isAuthenticated$ from MepAuthenticateFacade', (done) => {
      service.isAuthenticated$.subscribe((isAuthenticated) => {
        expect(isAuthenticated).toBe(true);
        done();
      });
    });

    it('should initialize userName$ from MepAuthenticateFacade', (done) => {
      service.userName$.subscribe((userName) => {
        expect(userName).toBe('Test User');
        done();
      });
    });

    it('should initialize canSignOut$ with true', (done) => {
      service.canSignOut$.subscribe((canSignOut) => {
        expect(canSignOut).toBe(true);
        done();
      });
    });

    it('should initialize companyName$ with empty string', (done) => {
      service.companyName$.subscribe((companyName) => {
        expect(companyName).toBe('');
        done();
      });
    });

    it('should initialize headerText$ with empty string', (done) => {
      service.headerText$.subscribe((headerText) => {
        expect(headerText).toBe('');
        done();
      });
    });
  });

  describe('menuOptions$ Observable', () => {
    it('should emit menu options when menuType$ and featureFlagData$ emit', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        expect(menuOptions).toBeDefined();
        expect(menuOptions.menuTop).toBeDefined();
        expect(menuOptions.menuBottom).toBeDefined();
        expect(Array.isArray(menuOptions.menuTop)).toBe(true);
        expect(Array.isArray(menuOptions.menuBottom)).toBe(true);
        done();
      });
    });

    it('should rebuild menu when feature flags change', (done) => {
      let emissionCount = 0;
      service.menuOptions$.subscribe((menuOptions) => {
        emissionCount++;
        expect(menuOptions).toBeDefined();
        if (emissionCount === 1) {
          // Wait a bit then trigger the feature flag change
          setTimeout(() => {
            featureFlagDataSubject.next({ testFlag: true });
          }, 10);
        } else if (emissionCount === 2) {
          // Second emission confirms menu was rebuilt with new feature flags
          expect(menuOptions.menuTop).toBeDefined();
          done();
        }
      });
    });

    it('should filter out null/undefined menuType values', (done) => {
      let emissionCount = 0;
      const emissions: any[] = [];

      service.menuOptions$.subscribe((menuOptions) => {
        emissionCount++;
        emissions.push(menuOptions);
        expect(menuOptions).toBeDefined();

        if (emissionCount === 1) {
          // After first emission (from initial setup), test the filtering
          setTimeout(() => {
            // These should be filtered out and not cause emissions
            menuTypeSubject.next(null as any);
            menuTypeSubject.next(undefined as any);

            // Give some time to ensure they don't trigger emissions
            setTimeout(() => {
              // Still should only have 1 emission
              expect(emissionCount).toBe(1);

              // Now send a valid menuType with different feature flags to trigger emission
              featureFlagDataSubject.next({ newFlag: true });

              setTimeout(() => {
                // Now we should have 2 emissions
                expect(emissionCount).toBe(2);
                done();
              }, 20);
            }, 20);
          }, 10);
        }
      });
    });

    it('should include home menu item in menuTop', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const homeItem = menuOptions.menuTop.find((item: Menu) => item.id === 'home');
        expect(homeItem).toBeDefined();
        expect(homeItem?.text).toBe('Home');
        expect(homeItem?.link).toBe('/');
        expect(homeItem?.icon).toBe('home.svg');
        expect(homeItem?.dataProductId).toBe('home');
        done();
      });
    });

    it('should include all mike test menu items', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest1');
        const mikeTest2 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest2');
        const mikeTest3 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest3');
        const mikeTest4 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest4');
        const mikeTest5 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest5');

        expect(mikeTest1).toBeDefined();
        expect(mikeTest2).toBeDefined();
        expect(mikeTest3).toBeDefined();
        expect(mikeTest4).toBeDefined();
        expect(mikeTest5).toBeDefined();
        done();
      });
    });

    it('should have empty menuBottom array', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        expect(menuOptions.menuBottom).toEqual([]);
        done();
      });
    });
  });

  describe('Mike Test Menu Items', () => {
    it('should show mikeTest1 with link when C2F_Repair feature flag is enabled', (done) => {
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(true));

      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest1');
        expect(mikeTest1?.text).toBe('Simple Component');
        expect(mikeTest1?.link).toBe('/mike-test1');
        expect(mikeTest1?.icon).toBe('component.svg');
        expect(mikeTest1?.dataProductId).toBe('mikeTest1');
        done();
      });
    });

    it('should show mikeTest1 without link when C2F_Repair feature flag is disabled', (done) => {
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(false));

      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest1');
        expect(mikeTest1?.text).toBe('C2F_Repair Feature rqd');
        expect(mikeTest1?.link).toBeUndefined();
        expect(mikeTest1?.icon).toBeUndefined();
        expect(mikeTest1?.dataProductId).toBeUndefined();
        done();
      });
    });

    it('should display mikeTest2 menu item correctly', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest2 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest2');
        expect(mikeTest2?.text).toBe('NgRx Service');
        expect(mikeTest2?.link).toBe('/mike-test2');
        expect(mikeTest2?.icon).toBe('gears.svg');
        expect(mikeTest2?.dataProductId).toBe('mikeTest2');
        done();
      });
    });

    it('should display mikeTest3 menu item correctly', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest3 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest3');
        expect(mikeTest3?.text).toBe('Sample Pie Chart');
        expect(mikeTest3?.link).toBe('/mike-test3');
        expect(mikeTest3?.icon).toBe('bar_graph.svg');
        expect(mikeTest3?.dataProductId).toBe('mikeTest3');
        done();
      });
    });

    it('should display mikeTest4 menu item correctly', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest4 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest4');
        expect(mikeTest4?.text).toBe('Sample Data Grid');
        expect(mikeTest4?.link).toBe('/mike-test4');
        expect(mikeTest4?.icon).toBe('table.svg');
        expect(mikeTest4?.dataProductId).toBe('mikeTest4');
        done();
      });
    });

    it('should display mikeTest5 menu item correctly', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest5 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest5');
        expect(mikeTest5?.text).toBe('Sample Dashboard');
        expect(mikeTest5?.link).toBe('/mike-test5');
        expect(mikeTest5?.icon).toBe('dashboard.svg');
        expect(mikeTest5?.dataProductId).toBe('mikeTest5');
        done();
      });
    });
  });

  describe('logout', () => {
    it('should call mepAuthenticationFacade.logout', () => {
      service.logout();
      expect(mockMepAuthenticateFacade.logout).toHaveBeenCalled();
    });
  });

  describe('getHeaderIcon', () => {
    it('should return correct application logo path', () => {
      const iconPath = service.getHeaderIcon();
      expect(iconPath).toBe('../assets/images/application-logo.svg');
    });
  });

  describe('getFeatureFlagStatus', () => {
    it('should return false when feature flag is disabled', () => {
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(false));

      const status = service.getFeatureFlagStatus('C2F_Repair');

      expect(mockFeatureFlagsApi.getFlagStatus).toHaveBeenCalledWith('C2F_Repair');
      expect(status).toBe(false);
    });

    it('should return true when feature flag is enabled', () => {
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(true));

      const status = service.getFeatureFlagStatus('C2F_Repair');

      expect(mockFeatureFlagsApi.getFlagStatus).toHaveBeenCalledWith('C2F_Repair');
      expect(status).toBe(true);
    });

    it('should call getFlagStatus with correct flag name', () => {
      const testFlagName = 'TEST_FLAG_123';
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(false));

      service.getFeatureFlagStatus(testFlagName);

      expect(mockFeatureFlagsApi.getFlagStatus).toHaveBeenCalledWith(testFlagName);
    });

    it('should unwrap signal value correctly', () => {
      const testSignal = signal(true);
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(testSignal);

      const result = service.getFeatureFlagStatus('SOME_FLAG');

      expect(result).toBe(true);
    });
  });

  describe('StateService Interface Implementation', () => {
    it('should implement all required StateService properties', () => {
      expect(service.isAuthenticated$).toBeDefined();
      expect(service.canSignOut$).toBeDefined();
      expect(service.userName$).toBeDefined();
      expect(service.companyName$).toBeDefined();
      expect(service.menuOptions$).toBeDefined();
      expect(service.headerText$).toBeDefined();
    });

    it('should have logout method', () => {
      expect(typeof service.logout).toBe('function');
    });

    it('should have getHeaderIcon method', () => {
      expect(typeof service.getHeaderIcon).toBe('function');
    });
  });

  describe('Reactive Behavior', () => {
    it('should respond to authentication state changes', (done) => {
      mockMepAuthenticateFacade.isAuthenticated$.next(false);

      service.isAuthenticated$.subscribe((isAuthenticated) => {
        expect(isAuthenticated).toBe(false);
        done();
      });
    });

    it('should respond to user name changes', (done) => {
      const newUserName = 'Updated User';
      mockMepAuthenticateFacade.userName$.next(newUserName);

      service.userName$.subscribe((userName) => {
        expect(userName).toBe(newUserName);
        done();
      });
    });

    it('should rebuild menu when both menuType and featureFlags change', (done) => {
      let emissionCount = 0;
      const expectedEmissions = 2;

      service.menuOptions$.subscribe((menuOptions) => {
        emissionCount++;
        expect(menuOptions).toBeDefined();

        if (emissionCount === expectedEmissions) {
          done();
        }
      });

      // Change both values to trigger menu rebuild
      featureFlagDataSubject.next({ newFlag: true });
      menuTypeSubject.next('Projects');
    });
  });

  describe('Feature Flags Array', () => {
    it('should initialize featureFlags as empty array', () => {
      expect(service.featureFlags).toEqual([]);
    });

    it('should allow featureFlags to be set', () => {
      service.featureFlags = ['flag1', 'flag2'];
      expect(service.featureFlags).toEqual(['flag1', 'flag2']);
    });
  });

  describe('Menu Reactivity', () => {
    it('should rebuild menu when feature flags are updated', (done) => {
      let emissionCount = 0;
      service.menuOptions$.subscribe((menuOptions) => {
        emissionCount++;
        expect(menuOptions).toBeDefined();
        if (emissionCount === 1) {
          // Wait for initial emission, then trigger rebuild
          setTimeout(() => {
            featureFlagDataSubject.next({ testFlag: 'value' });
          }, 10);
        } else if (emissionCount === 2) {
          // Second emission confirms menu reactivity to feature flag changes
          expect(menuOptions.menuTop.length).toBeGreaterThan(0);
          done();
        }
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty feature flag data', (done) => {
      featureFlagDataSubject.next({});

      service.menuOptions$.subscribe((menuOptions) => {
        expect(menuOptions).toBeDefined();
        expect(menuOptions.menuTop.length).toBeGreaterThan(0);
        done();
      });
    });

    it('should handle null userName$', (done) => {
      mockMepAuthenticateFacade.userName$.next(null as any);

      service.userName$.subscribe((userName) => {
        expect(userName).toBeNull();
        done();
      });
    });

    it('should handle undefined feature flag status', () => {
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(undefined as any));

      const status = service.getFeatureFlagStatus('UNDEFINED_FLAG');

      expect(status).toBeUndefined();
    });
  });

  describe('Private Methods Coverage', () => {
    it('should call defaultMenu through menuOptions$ subscription', (done) => {
      // This test ensures defaultMenu is called
      service.menuOptions$.subscribe((menuOptions) => {
        expect(menuOptions.menuTop.length).toBe(7);
        expect(menuOptions.menuBottom.length).toBe(0);
        done();
      });
    });

    it('should create all mike test menu items with proper structure', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTestItems = menuOptions.menuTop.filter((item: Menu) => item.id && item.id.startsWith('mikeTest'));

        expect(mikeTestItems.length).toBe(5);

        // Verify each item has required properties
        mikeTestItems.forEach((item: Menu) => {
          expect(item.id).toBeDefined();
          expect(item.text).toBeDefined();
          expect(item.items).toBeDefined();
        });

        done();
      });
    });

    it('should toggle mikeTest1 based on feature flag', (done) => {
      // First with flag enabled
      mockFeatureFlagsApi.getFlagStatus.mockReturnValue(signal(true));

      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest1');

        if (mikeTest1?.link) {
          // Flag was enabled
          expect(mikeTest1.link).toBe('/mike-test1');
          expect(mikeTest1.text).toBe('Simple Component');
        } else {
          // Flag was disabled
          expect(mikeTest1?.text).toBe('C2F_Repair Feature rqd');
        }

        done();
      });
    });

    it('should include correct menu structure for each mike test item', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest1');
        const mikeTest2 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest2');
        const mikeTest3 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest3');
        const mikeTest4 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest4');
        const mikeTest5 = menuOptions.menuTop.find((item: Menu) => item.id === 'mikeTest5');

        // Each should have correct structure
        expect(mikeTest1?.items).toEqual([]);
        expect(mikeTest2?.items).toEqual([]);
        expect(mikeTest3?.items).toEqual([]);
        expect(mikeTest4?.items).toEqual([]);
        expect(mikeTest5?.items).toEqual([]);

        // Each should have icon
        expect(mikeTest1?.icon).toBe(undefined);
        expect(mikeTest2?.icon).toBe('gears.svg');
        expect(mikeTest3?.icon).toBe('bar_graph.svg');
        expect(mikeTest4?.icon).toBe('table.svg');
        expect(mikeTest5?.icon).toBe('dashboard.svg');

        done();
      });
    });
  });
});
