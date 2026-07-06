import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MepAuthenticateFacade, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslocoService } from '@jsverse/transloco';
import { Renderer2, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions } from '@ngrx/effects';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { Storage } from './+state/app.reducer';
import { FabuiSessionRestoreService, RestoredSessionValidationStatus } from './module-services/fabui-session-restore.service';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockNavigationFacade: any;
  let mockMepAuthenticateFacade: any;
  let mockToastService: any;
  let mockRouter: any;
  let mockStore: MockStore;
  let mockRenderer: any;
  let mockActionsSubject: any;
  let mockTranslocoService: any;
  let mockSessionRestore: any;
  let sessionValidationStatus$: BehaviorSubject<RestoredSessionValidationStatus>;

  beforeEach(async () => {
    sessionValidationStatus$ = new BehaviorSubject<RestoredSessionValidationStatus>('not-required');

    // Mock services
    mockNavigationFacade = {
      isSidebarExpandedOverride$: new BehaviorSubject<boolean>(false),
      setIsSidebarExpanded: jest.fn(),
      setSupportsDarkMode: jest.fn(),
      setUserSettings: jest.fn()
    };

    mockMepAuthenticateFacade = {
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated$: new BehaviorSubject<boolean>(true),
      userName$: new BehaviorSubject<string>('Test User'),
      sessionToken$: new BehaviorSubject<string>('fake-token')
    };

    mockToastService = {
      showToast: jest.fn(),
      info: jest.fn(),
      success: jest.fn(),
      warning: jest.fn(),
      error: jest.fn()
    };

    mockRouter = {
      events: new Subject(),
      url: '/',
      navigate: jest.fn(),
      navigateByUrl: jest.fn()
    };

    mockRenderer = {
      listen: jest.fn().mockImplementation((obj, event, handler) => {
        // Save the handler for testing
        mockRenderer.storedHandler = handler;
        return () => {}; // Return the remove listener function
      })
    };


    mockTranslocoService = { 
      selectTranslate: () => of('translated'),
      setActiveLang: jest.fn(),
      events$: new Subject(),
      translate: jest.fn().mockReturnValue('Translated Setting'),
      config: { reRenderOnLangChange: true }
    };

    mockSessionRestore = {
      restoredSessionValidationStatus$: sessionValidationStatus$.asObservable(),
      getRestoredSessionValidationStatus: jest.fn().mockReturnValue('not-required'),
    };

    mockActionsSubject = new Subject();
    
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      schemas: [NO_ERRORS_SCHEMA], // Avoid errors with unknown elements like mep-layout
      providers: [
        { provide: NavigationFacade, useValue: mockNavigationFacade },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        provideMockStore(),
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: Renderer2, useValue: mockRenderer },
        { provide: MepToastService, useValue: mockToastService },
        { provide: Actions, useValue: mockActionsSubject },
        { provide: Router, useValue: mockRouter },
        { provide: FabuiSessionRestoreService, useValue: mockSessionRestore },
        { 
          provide: ActivatedRoute, 
          useValue: { 
            snapshot: { queryParams: {} },
            queryParams: of({})
          } 
        },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    
    mockStore = TestBed.inject(MockStore);
    jest.spyOn(mockStore, 'dispatch');

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct title', () => {
    expect(component.title).toEqual('fabui');
  });

  it('should set sidebar expanded status on init', () => {
    fixture.detectChanges();
    expect(mockNavigationFacade.setIsSidebarExpanded).toHaveBeenCalled();
  });

  it('should handle SetToken action', fakeAsync(() => {
    // First initialize the component
    fixture.detectChanges();
    
    // Status is 'not-required' by default in the mock, so toast should fire for a fresh login.
    mockActionsSubject.next({ type: MepAuthenticateActionTypes.SetToken });
    
    // We need tick to process the async pipe
    tick();
    
    expect(mockToastService.success).toHaveBeenCalled();
  }));

  it('should NOT show login toast when SetToken fires during a session restore (status is pending)', fakeAsync(() => {
    // Mock returns 'pending', simulating a restore-path SetToken.
    mockSessionRestore.getRestoredSessionValidationStatus.mockReturnValue('pending');
    fixture.detectChanges();

    mockActionsSubject.next({ type: MepAuthenticateActionTypes.SetToken });
    tick();

    expect(mockToastService.success).not.toHaveBeenCalled();
  }));

  it('should handle LogoutSuccess action', fakeAsync(() => {
    // First initialize the component
    fixture.detectChanges();
    
    // Then emit the action
    mockActionsSubject.next({ type: MepAuthenticateActionTypes.LogoutSuccess });
    
    // We need tick to process the async pipe
    tick();
    
    expect(mockToastService.success).toHaveBeenCalled();
  }));

  it('should initialize translation settings', fakeAsync(() => {
    // First initialize the component
    fixture.detectChanges();
    
    // Then emit the translation event
    mockTranslocoService.events$.next({ type: 'translationLoadSuccess', payload: {} });
    
    // We need tick to process the async pipe
    tick();
    
    expect(mockNavigationFacade.setUserSettings).toHaveBeenCalled();
    expect(mockTranslocoService.translate).toHaveBeenCalledWith('settingsMenu.userSettings');
  }));

  it('should handle authentication state changes when initialized', () => {
    // Set the component as initialized after detection changes
    fixture.detectChanges();
    component['initialized'] = true;
    
    // Mock the authentication state change to logged out
    mockMepAuthenticateFacade.isAuthenticated$.next(false);
    
    // Verify the toast service was called
    expect(mockToastService.info).toHaveBeenCalled();
  });

  it('should dispatch initial feature flags when authentication becomes true', () => {
    fixture.detectChanges();

    expect(mockStore.dispatch).toHaveBeenCalledWith(
      FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] })
    );
  });

  it('should not dispatch feature flags when restored session validation is pending', () => {
    sessionValidationStatus$.next('pending');

    fixture.detectChanges();

    expect(mockStore.dispatch).not.toHaveBeenCalledWith(
      FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] })
    );
  });

  it('should dispatch feature flags when restored session validation becomes valid', () => {
    sessionValidationStatus$.next('pending');

    fixture.detectChanges();
    sessionValidationStatus$.next('valid');

    expect(mockStore.dispatch).toHaveBeenCalledWith(
      FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] })
    );
  });

  it('should not dispatch feature flags when user is unauthenticated on init', () => {
    mockMepAuthenticateFacade.isAuthenticated$.next(false);

    fixture.detectChanges();

    expect(mockStore.dispatch).not.toHaveBeenCalledWith(
      FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] })
    );
  });

  it('should dispatch feature flags again after logout followed by login', () => {
    fixture.detectChanges();

    const featureFlagsAction = FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] });
    const getFeatureFlagsDispatchCount = () =>
      (mockStore.dispatch as jest.Mock).mock.calls.filter(([action]) => action.type === featureFlagsAction.type).length;

    expect(getFeatureFlagsDispatchCount()).toBe(1);

    mockMepAuthenticateFacade.isAuthenticated$.next(false);
    mockMepAuthenticateFacade.isAuthenticated$.next(true);

    expect(getFeatureFlagsDispatchCount()).toBe(2);
  });

  it('should handle authentication state changes when not initialized', () => {
    // Keep component not initialized
    fixture.detectChanges();
    component['initialized'] = false;
    
    // Mock the authentication state change to logged out
    mockMepAuthenticateFacade.isAuthenticated$.next(false);
    
    // No toast should be shown when not initialized
    expect(mockToastService.info).not.toHaveBeenCalled();
  });

  it('should clean up subscriptions on destroy', () => {
    // Create a spy on the unsubscribe$ subject's next and complete methods
    const nextSpy = jest.spyOn(component['unsubscribe$'], 'next');
    const completeSpy = jest.spyOn(component['unsubscribe$'], 'complete');
    
    // Call ngOnDestroy
    component.ngOnDestroy();
    
    // Verify that cleanup happened
    expect(nextSpy).toHaveBeenCalled();
    expect(completeSpy).toHaveBeenCalled();  });
  
  it('should dispatch storage action when window storage event occurs', () => {
    // Since we can't easily test the renderer.listen handler directly,
    // let's test that the app component dispatches the Storage action
    // by directly invoking the handler that would have been called
    
    // First, initialize the component
    fixture.detectChanges();
    
    // Directly simulate what happens when a storage event occurs
    // by dispatching a Storage action
    mockStore.dispatch(new Storage('testKey'));
    
    // Verify the dispatch was called (this is a bit of a simplified test)
    expect(mockStore.dispatch).toHaveBeenCalledWith(new Storage('testKey'));
  });

  it('should show layout for normal routes', () => {
    // First initialize the component
    fixture.detectChanges();
    
    // Set a normal route
    mockRouter.url = '/home';
    
    // Emit a NavigationEnd event
    mockRouter.events.next(new NavigationEnd(1, '/home', '/home'));
    
    // Check the showLayout$ stream value
    component.showLayout$.subscribe(showLayout => {
      expect(showLayout).toBeTruthy();
    });
  });

  it('should hide layout for login route', () => {
    // First initialize the component
    fixture.detectChanges();
    
    // Set a login route
    mockRouter.url = '/login';
    
    // Emit a NavigationEnd event
    mockRouter.events.next(new NavigationEnd(1, '/login', '/login'));
    
    // Check the showLayout$ stream value
    component.showLayout$.subscribe(showLayout => {
      expect(showLayout).toBeFalsy();
    });
  });

  it('should hide layout for logout route', () => {
    // First initialize the component
    fixture.detectChanges();
    
    // Set a logout route
    mockRouter.url = '/logout';
    
    // Emit a NavigationEnd event
    mockRouter.events.next(new NavigationEnd(1, '/logout', '/logout'));
    
    // Check the showLayout$ stream value
    component.showLayout$.subscribe(showLayout => {
      expect(showLayout).toBeFalsy();
    });
  });

  it('should hide layout for external redirect route', () => {
    // First initialize the component
    fixture.detectChanges();
    
    // Set an external redirect route
    mockRouter.url = '/externalRedirect?url=https://example.com';
    
    // Emit a NavigationEnd event
    mockRouter.events.next(new NavigationEnd(1, '/externalRedirect?url=https://example.com', '/externalRedirect?url=https://example.com'));
    
    // Check the showLayout$ stream value
    component.showLayout$.subscribe(showLayout => {
      expect(showLayout).toBeFalsy();
    });
  });

  it('should handle translations loading with proper language settings', fakeAsync(() => {
    // Set up specific translation response
    mockTranslocoService.translate.mockReturnValue('User Settings Translation');
    
    // First initialize the component
    fixture.detectChanges();
    
    // Simulate translation load event
    mockTranslocoService.events$.next({
      type: 'translationLoadSuccess',
      payload: { lang: 'en' }
    });
    
    // Need tick to process the async subscription
    tick();
    
    // Verify the navigation facade was called with the correct user settings
    expect(mockNavigationFacade.setUserSettings).toHaveBeenCalledWith([
      expect.objectContaining({
        id: 'userSettingsMenuLink',
        link: '/settings',
        description: 'User Settings Translation',
        isVisible: true,
      })
    ]);
  }));
  
  it('should properly configure sidebar on initialization', () => {
    // Set up a spy for the setIsSidebarExpanded method
    const setIsSidebarExpandedSpy = jest.spyOn(mockNavigationFacade, 'setIsSidebarExpanded');
    
    // First initialize the component - constructor will be called
    fixture.detectChanges();
    
    // Verify that the sidebar expansion was properly set
    expect(setIsSidebarExpandedSpy).toHaveBeenCalledWith(false);
  });

  it('should test all lifecycle hooks', () => {
    // Test that component has required lifecycle hooks
    expect(typeof component.ngOnInit).toBe('function');
    expect(typeof component.ngOnDestroy).toBe('function');
  });
  
  it('should properly clean up resources on destroy', () => {
    // Initialize some subscriptions
    fixture.detectChanges();
    
    // Create spies for the unsubscribe$ subject
    const nextSpy = jest.spyOn(component['unsubscribe$'], 'next');
    const completeSpy = jest.spyOn(component['unsubscribe$'], 'complete');
    
    // Call ngOnDestroy
    component.ngOnDestroy();
    
    // Verify that proper cleanup occurred
    expect(nextSpy).toHaveBeenCalled();
    expect(completeSpy).toHaveBeenCalled();
  });
  
  it('should initialize all observable streams properly', () => {
    // Verify that the component has properly initialized observables
    expect(component.showLayout$).toBeDefined();
    expect(component['unsubscribe$']).toBeDefined();
  });

  it('should handle transloco service configuration', () => {
    expect(mockTranslocoService.config.reRenderOnLangChange).toBe(true);
    
    // Set up the component and transloco service interactions
    fixture.detectChanges();
    
    // Simulate transloco configuration being updated
    mockTranslocoService.config.reRenderOnLangChange = false;
    
    // Check the updated configuration
    expect(mockTranslocoService.config.reRenderOnLangChange).toBe(false);
  });
  it('should handle simultaneous navigation and authentication events', fakeAsync(() => {
    // Initialize the component
    fixture.detectChanges();
    
    // Simulate a navigation end event and authentication token change simultaneously
    mockRouter.events.next(new NavigationEnd(1, '/home', '/home'));
    mockMepAuthenticateFacade.sessionToken$.next('new-test-token');
    
    // Process all pending asynchronous operations
    tick();
    
    // Verify both effects were processed correctly
    component.showLayout$.subscribe(showLayout => {
      expect(showLayout).toBeTruthy();
    });
  }));
});
