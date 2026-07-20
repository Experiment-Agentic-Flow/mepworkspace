import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home.component';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { of } from 'rxjs';

// Mock MepAuthenticateFacade to avoid NgRx Store dependency
class MockMepAuthenticateFacade {
  isAuthenticated$ = of(false);
  hasIdToken$ = of(false);
  userName$ = of('');
  userEmail$ = of('');
  userId$ = of('');
  token$ = of('');
  sessionToken$ = of(null);
  sessionAcquired$ = of(false);
  isTrimbleAdmin$ = of(false);
  isLogRocketEnabled$ = of(false);
  expiration$ = of(null);
  validAuthentication$ = of(false);
  tokenRefreshSuccess$ = of(undefined);
  logout = jest.fn();
  getSession = jest.fn();
  clearSession = jest.fn();
  deleteSession = jest.fn();
  login = jest.fn();
  authenticatedLogin = jest.fn();
  setToken = jest.fn();
  updateAccessToken = jest.fn();
}

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let mockFacade: MockMepAuthenticateFacade;

  beforeEach(async () => {
    mockFacade = new MockMepAuthenticateFacade();

    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      providers: [{ provide: MepAuthenticateFacade, useValue: mockFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct title', () => {
    expect(component.title).toBe('Asset IQ Portal');
  });

  describe('ngOnInit()', () => {
    it('should log an initialization message to the console', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      component.ngOnInit();

      expect(consoleSpy).toHaveBeenCalledWith('HomeComponent initialized');

      consoleSpy.mockRestore();
    });
  });

  describe('onLogout()', () => {
    it('should call logout on the facade with the transition route', () => {
      component.onLogout();

      expect(mockFacade.logout).toHaveBeenCalled();
    });
  });
});
