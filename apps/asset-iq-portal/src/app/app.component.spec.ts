import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router, NavigationEnd, Event, RouterOutlet } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  
  // Subjects to control our streams manually in tests
  let routerEvents$ : Subject<Event>;
  let isAuthenticated$: BehaviorSubject<boolean>;

  let mockRouter: any;
  let mockApi: any;

 beforeEach(() => {
    routerEvents$ = new Subject<Event>();
    isAuthenticated$ = new BehaviorSubject<boolean>(false);

    mockRouter = {
      events: routerEvents$.asObservable(),
      url: '/initial-path',
      navigate: jest.fn()
    };

    mockApi = {
      isAuthenticated$: isAuthenticated$.asObservable()
    };

    TestBed.configureTestingModule({
      declarations: [AppComponent],
      imports: [RouterOutlet], // 💡 2. Add RouterOutlet here to recognize <router-outlet>
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: AuthenticateApi, useValue: mockApi }
      ]
    });
  });

  // Helper function to handle component compilation dynamically per test
  function setupComponent() {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create the component', () => {
    setupComponent();
    expect(component).toBeTruthy();
  });

  describe('Selected Path Extraction', () => {
    it('should parse the first segment of the router url on initialization', () => {
      mockRouter.url = '/dashboard/analytics/overview';
      setupComponent();

      // The combineLatest triggers immediately due to startWith() and BehaviorSubject(false)
      expect(component.selectedPath).toBe('dashboard');
    });

    it('should parse an empty string if the URL is just root root ("/")', () => {
      mockRouter.url = '/';
      setupComponent();

      expect(component.selectedPath).toBe('');
    });

    it('should fall back to an empty string if the URL has no segment', () => {
      mockRouter.url = '';
      setupComponent();

      expect(component.selectedPath).toBe('');
    });
  });

  describe('Authentication & Navigation Redirection', () => {
    it('should NOT navigate anywhere if the user is not authenticated', () => {
      mockRouter.url = '/settings/profile';
      isAuthenticated$.next(false);
      setupComponent();

      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should immediately redirect to the selected path if authenticated on init', () => {
      mockRouter.url = '/billing/invoices';
      isAuthenticated$.next(true); // Simulate logged-in user
      setupComponent();

      expect(component.selectedPath).toBe('billing');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/', 'billing']);
    });

    it('should re-evaluate and navigate when a new NavigationEnd event fires', () => {
      mockRouter.url = '/home';
      setupComponent(); // Loaded initially while logged out

      // 1. User logs in
      isAuthenticated$.next(true);

      // 2. Route changes to a new module
      mockRouter.url = '/admin/users';
      const navigationEndEvent = new NavigationEnd(1, '/admin/users', '/admin/users');
      routerEvents$.next(navigationEndEvent);

      // Assertions
      expect(component.selectedPath).toBe('admin');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/', 'admin']);
    });
  });
});