import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { AppComponent } from './app.component';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { environment } from '../environments/environment';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Subject, of } from 'rxjs';
import { RouterModule } from '@angular/router';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mockAptrinsicService: Partial<AptrinsicService>;

  beforeEach(() => {
    mockMepAuthenticateFacade = {
      sessionToken$: new Subject<SessionToken>(),
      authenticatedLogin: jest.fn(),
    };

    mockAptrinsicService = {
      initializeGainsight: jest.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [AppComponent, LayoutComponent],
      imports: [RouterModule],
      providers: [
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        { provide: AptrinsicService, useValue: mockAptrinsicService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize Gainsight with aptrinsic key on ngOnInit', () => {
    const testToken: SessionToken = { expires: new Date(Date.now() + 3600000).toISOString() } as any;
    mockMepAuthenticateFacade.sessionToken$ = of(testToken);

    component.ngOnInit();

    expect(mockAptrinsicService.initializeGainsight).toHaveBeenCalledWith(environment.aptrinsicKey);
  });

  it('should call scheduleTokenRefresh when a token is received', fakeAsync(() => {
    const testToken: SessionToken = { expires: new Date().toISOString() } as any;
    jest.spyOn(component, 'scheduleTokenRefresh');

    component.ngOnInit();
    (mockMepAuthenticateFacade.sessionToken$ as Subject<SessionToken>).next(testToken);

    flush();

    expect(component.scheduleTokenRefresh).toHaveBeenCalled();
  }));

  it('should set timeout to refresh token before it expires', fakeAsync(() => {
    const testToken: SessionToken = { expires: new Date(Date.now() + 3600000).toISOString() } as any;
    component.token = testToken;

    component.scheduleTokenRefresh();
    tick(3600000 - component['expiryThresholdMins']);

    expect(mockMepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
  }));

  it('should unsubscribe from sessionToken$ on ngOnDestroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
