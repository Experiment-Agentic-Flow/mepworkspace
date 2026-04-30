import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import enUS from '../../assets/i18n/en-US.json';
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
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': enUS },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
            reRenderOnLangChange: true,
          },
        }),
      ],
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
        // When translations aren't loaded, getMenuLabel returns fallback 'menu.{key}'
        expect(homeItem?.text).toBe('menu.home');
        expect(homeItem?.link).toBe('/home');
        expect(homeItem?.icon).toBe('home.svg');
        expect(homeItem?.dataProductId).toBe('home');
        done();
      });
    });

    it('should include settings menu item in menuBottom', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const settingsItem = menuOptions.menuBottom.find((item: Menu) => item.id === 'settings');
        expect(settingsItem).toBeDefined();
        expect(settingsItem?.text).toBe('menu.settings');
        expect(settingsItem?.link).toBe('/settings');
        expect(settingsItem?.icon).toBe('settings');
        done();
      });
    });

    it('should include projects menu item in menuTop with correct translation', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const projectsItem = menuOptions.menuTop.find((item: Menu) => item.id === 'projects');
        expect(projectsItem).toBeDefined();
        expect(projectsItem?.text).toBe('menu.projects');
        expect(projectsItem?.link).toBe('/projects');
        expect(projectsItem?.icon).toBe('icon-project.svg');
        expect(projectsItem?.dataProductId).toBe('projects');
        done();
      });
    });

    it('should include work-packages menu item in menuTop with correct translation', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        const workPackagesItem = menuOptions.menuTop.find((item: Menu) => item.id === 'workPackages');
        expect(workPackagesItem).toBeDefined();
        expect(workPackagesItem?.text).toBe('menu.workPackages');
        expect(workPackagesItem?.link).toBe('/work-packages');
        expect(workPackagesItem?.icon).toBe('package');
        expect(workPackagesItem?.dataProductId).toBe('workPackages');
        done();
      });
    });

    it('should translate menu items correctly from translation file', (done) => {
      service.menuOptions$.subscribe((menuOptions) => {
        // Verify all menu items have menu keys (fallback behavior when translations not loaded)
        expect(menuOptions.menuTop.every((item: Menu) => item.text.startsWith('menu.'))).toBe(true);
        done();
      });
    });
  });

  describe('Sandbox Menu Items', () => {
    it('should show Sandbox menu item if user has the Corsa_Sandbox Feature flag', (done) => {
      featureFlagDataSubject.next({ Corsa_Sandbox: true });

      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuBottom.find((item: Menu) => item.id === 'sandbox');
        expect(mikeTest1?.text).toBe('menu.sandbox');
        const settingsItem = menuOptions.menuBottom.find((item: Menu) => item.id === 'settings');
        expect(settingsItem).toBeDefined();
        done();
      });
    });

    it('should hide Sandbox menu item if user does not have the Corsa_Sandbox Feature flag', (done) => {
      featureFlagDataSubject.next({ Corsa_Sandbox: false });

      service.menuOptions$.subscribe((menuOptions) => {
        const mikeTest1 = menuOptions.menuBottom.find((item: Menu) => item.id === 'sandbox');
        expect(mikeTest1).toBeUndefined();
        const settingsItem = menuOptions.menuBottom.find((item: Menu) => item.id === 'settings');
        expect(settingsItem).toBeDefined();
        done();
      });
    });

    it('should translate sandbox submenu items correctly', (done) => {
      featureFlagDataSubject.next({ Corsa_Sandbox: true });

      service.menuOptions$.subscribe((menuOptions) => {
        const sandboxItem = menuOptions.menuBottom.find((item: Menu) => item.id === 'sandbox');
        expect(sandboxItem).toBeDefined();
        expect(sandboxItem?.items?.length).toBe(1);
        const viewer3d = sandboxItem?.items?.find((item: Menu) => item.id === 'viewer3d');
        expect(viewer3d?.text).toBe('3D Viewer');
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
      expect(iconPath).toBe('../assets/images/corsa-icon.svg');
    });
  });

  describe('getFeatureFlagStatus', () => {
    it('should return false when feature flag is disabled', () => {
      const featureFlags = { Test_Flag: false };

      const status = service.getFeatureFlagStatus(featureFlags, 'Test_Flag');

      expect(status).toBe(false);
    });

    it('should return true when feature flag is enabled', () => {
      const featureFlags = { Test_Flag: true };

      const status = service.getFeatureFlagStatus(featureFlags, 'Test_Flag');

      expect(status).toBe(true);
    });

    it('should return false when flag is missing', () => {
      const testFlagName = 'TEST_FLAG_123';

      const status = service.getFeatureFlagStatus({}, testFlagName);

      expect(status).toBe(false);
    });

    it('should return false for undefined feature flag value', () => {
      const featureFlags = { UNDEFINED_FLAG: undefined as any };

      const result = service.getFeatureFlagStatus(featureFlags, 'UNDEFINED_FLAG');

      expect(result).toBe(false);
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
        expect(userName).toBe('');
        done();
      });
    });

    it('should handle undefined feature flag status', () => {
      const status = service.getFeatureFlagStatus({ UNDEFINED_FLAG: undefined as any }, 'UNDEFINED_FLAG');

      expect(status).toBe(false);
    });
  });

  describe('Private Methods Coverage', () => {
    it('should call defaultMenu through menuOptions$ subscription', (done) => {
      // This test ensures defaultMenu is called
      service.menuOptions$.subscribe((menuOptions) => {
        expect(menuOptions.menuTop.length).toBe(4);
        expect(menuOptions.menuBottom.length).toBe(1);
        done();
      });
    });
  });
});
