import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { LoginComponent } from './login.component'; // Adjust path as needed
import { StateService } from '../application-services/state.service';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  // Subjects to drive the combination stream
  let isAuthenticated$: BehaviorSubject<boolean>;
  let validAuthentication$: BehaviorSubject<boolean>;

  let mockRouter: jest.Mocked<any>;
  let mockStateService: any;

  beforeEach(() => {
    isAuthenticated$ = new BehaviorSubject<boolean>(false);
    validAuthentication$ = new BehaviorSubject<boolean>(false);

    mockRouter = {
      navigate: jest.fn(),
    };

    mockStateService = {
      isAuthenticated$: isAuthenticated$.asObservable(),
      validAuthentication$: validAuthentication$.asObservable(),
    };

    TestBed.configureTestingModule({
      declarations: [LoginComponent], // standalone: false, so it goes in declarations
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: StateService, useValue: mockStateService },
      ],
    });
  });

  // Helper function to initialize the component lifecycle dynamically
  function createComponent() {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Triggers ngOnInit
  }

  it('should create the component', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('Copyright Years', () => {
    it('should initialize copyright years correctly', () => {
      createComponent();
      expect(component.copyrightStartYear).toBe(2018);
      expect(component.copyrightCurrentYear).toBe(new Date().getFullYear());
    });
  });

  describe('ngOnInit - Auto Redirection Logic', () => {
    it('should NOT navigate if authenticated but authentication is invalid', () => {
      isAuthenticated$.next(true);
      validAuthentication$.next(false);
      createComponent();

      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should NOT navigate if authentication is valid but user is not authenticated', () => {
      isAuthenticated$.next(false);
      validAuthentication$.next(true);
      createComponent();

      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should auto-navigate to Home when BOTH authenticated and authentication is valid', () => {
      isAuthenticated$.next(true);
      validAuthentication$.next(true);
      createComponent();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/', AssetIQPortalRoutes.Home]);
    });

    it('should navigate dynamically if criteria becomes met after initialization', () => {
      createComponent(); // Starts false/false, no navigation
      expect(mockRouter.navigate).not.toHaveBeenCalled();

      // Update streams dynamically
      isAuthenticated$.next(true);
      validAuthentication$.next(true);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/', AssetIQPortalRoutes.Home]);
    });
  });

  describe('signInClick()', () => {
    it('should navigate to the Transition route when sign in is clicked', () => {
      createComponent();
      component.signInClick();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/', AssetIQPortalRoutes.Transition]);
    });
  });
});
