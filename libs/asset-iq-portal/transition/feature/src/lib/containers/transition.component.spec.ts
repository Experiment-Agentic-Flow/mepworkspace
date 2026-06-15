import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'; // 💡 Add this import
import { TransitionComponent } from './transition.component';
import { MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('TransitionComponent', () => {
  let component: TransitionComponent;
  let fixture: ComponentFixture<TransitionComponent>;

  let token$: Subject<string | null>;
  let validAuthentication$: Subject<boolean>;
  let tokenRefreshSuccess$: Subject<void>;
  let queryParams$: Subject<any>;

  let mockRouter: any;
  let mockActivatedRoute: any;
  let mockFacade: any;
  let mockCredentialService: any;

  beforeEach(() => {
    token$ = new Subject<string | null>();
    validAuthentication$ = new Subject<boolean>();
    tokenRefreshSuccess$ = new Subject<void>();
    queryParams$ = new Subject<any>();

    mockRouter = {
      currentNavigation: jest.fn().mockReturnValue(null),
      navigate: jest.fn()
    };

    mockActivatedRoute = {
      queryParams: queryParams$.asObservable()
    };

    mockFacade = {
      token$: token$.asObservable(),
      validAuthentication$: validAuthentication$.asObservable(),
      tokenRefreshSuccess$: tokenRefreshSuccess$.asObservable(),
      authenticatedLogin: jest.fn(),
      login: jest.fn()
    };

    mockCredentialService = {
      redirectUrl: '/redirect',
      clientIdQ: '?client_id=',
      consumerKey: 'mock-consumer-key',
      productId: 'mock-product-id',
      tpaasUrl: 'https://tpaas.com?'
    };

    TestBed.configureTestingModule({
      declarations: [TransitionComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: MepAuthenticateFacade, useValue: mockFacade },
        { provide: MepCredentialService, useValue: mockCredentialService }
      ],
      // 💡 THE FIX: Suppresses warnings for 'modus-wc-loader' or other Web Components
      schemas: [CUSTOM_ELEMENTS_SCHEMA] 
    });
  });

  function createComponent() {
    fixture = TestBed.createComponent(TransitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  function createMockWindow(initialUrl: string) {
    return {
      location: {
        _href: initialUrl,
        get href() { return this._href; },
        set href(value: string) { this._href = value; }
      }
    } as any;
  }

  it('should create the component safely', () => {
    createComponent();
    token$.next(null);
    queryParams$.next({});
    expect(component).toBeTruthy();
  });

  describe('When a token is present', () => {
    it('should refresh token and navigate to /home if authentication is invalid', () => {
      createComponent();

      token$.next('existing-token');
      validAuthentication$.next(false);
      tokenRefreshSuccess$.next();

      expect(mockFacade.authenticatedLogin).toHaveBeenCalledTimes(1);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/home']);
    });

    // 💡 THE FIX: Re-adding this branch hits the 13th missing branch path
    it('should do nothing if token is present and authentication is valid', () => {
      createComponent();

      token$.next('existing-token');
      validAuthentication$.next(true);

      expect(mockFacade.authenticatedLogin).not.toHaveBeenCalled();
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });
  });

  describe('When NO token is present', () => {
    it('should redirect to login page if "code" is missing and there is NO previous navigation history', () => {
      mockRouter.currentNavigation.mockReturnValue({ previousNavigation: null });
      
      const comp = createComponent();
      comp.window = createMockWindow('https://localhost/');

      token$.next(null);
      queryParams$.next({});

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
    });

    it('should redirect to TPaaS login URL if "code" is missing but previous navigation exists', () => {
      mockRouter.currentNavigation.mockReturnValue({
        previousNavigation: { finalUrl: '/some-route' }
      });
      
      const comp = createComponent();
      comp.window = createMockWindow('https://localhost/');

      token$.next(null);
      queryParams$.next({});

      expect(comp.window.location.href).toBe('https://tpaas.com?/redirect?client_id=mock-consumer-key');
    });

    it('should append identity provider overrides to TPaaS URL if automation flag is active', () => {
      mockRouter.currentNavigation.mockReturnValue({
        previousNavigation: { finalUrl: '/some-route' }
      });
      
      const comp = createComponent();
      comp.window = createMockWindow('https://localhost/?automation=true');

      token$.next(null);
      queryParams$.next({});

      const expectedAutomationUrl = 'https://tpaas.com?identity_provider=trimble_automation&/redirect?client_id=mock-consumer-key';
      expect(comp.window.location.href).toBe(expectedAutomationUrl);
    });

    it('should process login via facade if "code" query param exists', () => {
      const comp = createComponent();
      comp.window = createMockWindow('https://localhost/');

      token$.next(null);
      queryParams$.next({ code: 'auth-code-123' });

      expect(mockFacade.login).toHaveBeenCalledWith('auth-code-123', 'mock-product-id');
    });
  });
});