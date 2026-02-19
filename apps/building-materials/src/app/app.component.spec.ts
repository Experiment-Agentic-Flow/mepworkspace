import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('AppComponent', () => {
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let sessionTokenSubject: Subject<SessionToken>;

  beforeEach(async () => {
    sessionTokenSubject = new Subject<SessionToken>();
    mockMepAuthenticateFacade = {
      sessionToken$: sessionTokenSubject.asObservable(),
      authenticatedLogin: jest.fn(),
      logout: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade }],
    }).compileComponents();
  });

  it('should be created', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
  });

  it('should subscribe to sessionToken$ on init', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.ngOnInit();

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });

  it('should call authenticatedLogin when sessionToken is provided', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.ngOnInit();
    sessionTokenSubject.next({ token: 'test-token' } as SessionToken);

    expect(mockMepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
  });

  it('should not call authenticatedLogin when sessionToken is null', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.ngOnInit();
    sessionTokenSubject.next(null as any);

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });

  it('should not call authenticatedLogin when sessionToken is undefined', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.ngOnInit();
    sessionTokenSubject.next(undefined as any);

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });

  it('should handle multiple token emissions correctly', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.ngOnInit();
    sessionTokenSubject.next({ token: 'token1' } as SessionToken);
    sessionTokenSubject.next(null as any);
    sessionTokenSubject.next({ token: 'token2' } as SessionToken);

    expect(mockMepAuthenticateFacade.authenticatedLogin).toHaveBeenCalledTimes(2);
  });

  it('should unsubscribe when component is destroyed', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.ngOnInit();
    fixture.destroy();
    sessionTokenSubject.next({ token: 'test-token' } as SessionToken);

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });
});
