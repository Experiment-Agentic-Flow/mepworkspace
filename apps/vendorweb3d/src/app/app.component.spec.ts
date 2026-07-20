import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { AppComponent } from './app.component';
import { NavigationEnd, Router, Event as RouterEvent } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { environment } from '../environments/environment';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { RouterModule } from '@angular/router';

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerStubDirective {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}
describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mockAptrinsicService: Partial<AptrinsicService>;
  let mockRouter: Partial<Router>;
  let eventsSubject: Subject<RouterEvent>;

  beforeEach(async () => {
    eventsSubject = new Subject<RouterEvent>();

    mockRouter = {
      events: eventsSubject.asObservable(), // Expose as Observable
      url: '',
    };
    mockMepAuthenticateFacade = {
      sessionToken$: new Subject<SessionToken>(),
      authenticatedLogin: jest.fn(),
    };
    mockAptrinsicService = {
      initializeGainsight: jest.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([]), RouterModule],
      declarations: [LayoutComponent, MepSpinnerStubDirective, AppComponent],
      providers: [
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: Router, useValue: mockRouter },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        { provide: AptrinsicService, useValue: mockAptrinsicService },
        provideZoneChangeDetection(),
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
    const testToken = {
      expires: new Date(Date.now() + 3600000).toISOString(),
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken;

    mockMepAuthenticateFacade.sessionToken$ = of(testToken);

    component.ngOnInit();

    expect(mockAptrinsicService.initializeGainsight).toHaveBeenCalledWith(environment.aptrinsicKey);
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

  it('should set showSpinner to true initially', () => {
    component.ngOnInit();

    expect(component.showSpinner).toBe(true);
  });

  it('should set showSpinner to false after NavigationEnd event', () => {
    component.ngOnInit();

    eventsSubject.next(new NavigationEnd(1, '/test', '/test'));

    expect(component.showSpinner).toBe(false);
  });
});
