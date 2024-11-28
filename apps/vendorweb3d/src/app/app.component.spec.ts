import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { AppComponent } from './app.component';
import { NavigationEnd, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MockService } from 'ng-mocks';
import { Subject, of } from 'rxjs';
import { environment } from '../environments/environment';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { RouterModule } from '@angular/router';

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}
describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mockAptrinsicService: Partial<AptrinsicService>;
  let mockRouter: any;

  beforeEach(async () => {
    mockRouter = {
      events: new Subject(),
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
      declarations: [LayoutComponent, MepSpinnerDirectiveStub, AppComponent],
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
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  })

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize Gainsight with aptrinsic key on ngOnInit', () => {
    const testToken: SessionToken = { expires: new Date(Date.now() + 3600000).toISOString() } as any;
    mockMepAuthenticateFacade.sessionToken$ = of(testToken);

    component.ngOnInit();

    expect(mockAptrinsicService.initializeGainsight).toHaveBeenCalledWith(environment.aptrinsicKey);
  });

  it('should call authenticatedLogin when a token is received', fakeAsync(() => {
    const testToken: SessionToken = { expires: new Date().toISOString() } as any;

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

    mockRouter.events.next(new NavigationEnd(1, '/test', '/test'));

    expect(component.showSpinner).toBe(false);
  });
});
