import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject } from 'rxjs';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(async () => {
    mockMepAuthenticateFacade = {
      sessionToken$: new Subject<SessionToken>(),
      authenticatedLogin: jest.fn(),
      logout: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent],
      providers: [{ provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should call authenticatedLogin when a token is received', fakeAsync(() => {
    const testToken = {
      expires: new Date().toISOString(),
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken;

    component.ngOnInit();
    (mockMepAuthenticateFacade.sessionToken$ as Subject<SessionToken>).next(testToken);

    flush();

    expect(mockMepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
  }));

  it('should unsubscribe from sessionToken$ on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });

  it('should call logout method from facade', () => {
    component.logout();
    expect(mepAuthenticateFacade.logout).toHaveBeenCalled();
  });
});
