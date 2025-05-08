import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationStateService } from './navigation-state.service';

describe('NavigationStateService', () => {
  let service: NavigationStateService;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        {
          provide: MepAuthenticateFacade,
          useValue: {
            isAuthenticated$: of(true),
            userName$: of('John Doe'),
            userEmail$: of('johndoe@example.com'),
            logout: jest.fn(),
          },
        },
      ],
    });

    service = TestBed.inject(NavigationStateService);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize isAuthenticated$ with value from MepAuthenticateFacade', (done) => {
    service.isAuthenticated$.subscribe((isAuthenticated) => {
      expect(isAuthenticated).toBe(true);
      done();
    });
  });

  it('should initialize userName$ with value from MepAuthenticateFacade', (done) => {
    service.userName$.subscribe((userName) => {
      expect(userName).toBe('John Doe');
      done();
    });
  });

  it('should initialize userMail$ with value from MepAuthenticateFacade', (done) => {
    service.userMail$.subscribe((userMail) => {
      expect(userMail).toBe('johndoe@example.com');
      done();
    });
  });

  it('should initialize canSignOut$ as true', (done) => {
    service.canSignOut$.subscribe((canSignOut) => {
      expect(canSignOut).toBe(true);
      done();
    });
  });

  it('should call logout method from MepAuthenticateFacade when logout is called', () => {
    service.logout();
    expect(mepAuthenticateFacade.logout).toHaveBeenCalled();
  });

  it('should return null from getHeaderIcon method', () => {
    const result = service.getHeaderIcon();
    expect(result).toBeNull();
  });
});
