import { MockComponent } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { storeStub } from 'apps/livecount/stubs/angularStubs';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { AppComponent } from './app.component';
import { NavHeaderComponent } from './nav-header/nav-header.component';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { EMPTY, of } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Estimate } from '@hcworkspace/shared/estimates/model';
import { LiveCountMenuType } from '@hcworkspace/shared/navigation/model';
import { LogRocketService, MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

const notificationsFacadeStub: NotificationsFacade = <any>{
  notificationsStatus$: of(),
};
const navigationFacadeStub = {
  menuType$: EMPTY,
  isMenuTypeLoaded$: EMPTY,
};

const estimationsFacadeStub = <EstimatesFacade>{
  selectedEstimate$: of(<Estimate>{})
}

const licenseFacadeStub: LicenseFacade = <any>{
  license$: EMPTY,
};

const customerFacadeStub = <any>{
  customer$: of()
};

const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
  companySettings$: of(),
};

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()],
      declarations: [AppComponent, MockComponent(NavHeaderComponent)],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: NotificationsFacade, useFactory: () => notificationsFacadeStub },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimationsFacadeStub) },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void { },
            }),
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout() {
                return true;
              },
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight() { },
              aptrinsicIdentify() { }
            }),
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'livecount'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('livecount');
  });


  it('it should set title as estimate name if the menu type is Jobs', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const navigationFacade = TestBed.inject(NavigationFacade);
    const navigationFacadeSpy = spyOn(navigationFacade, 'setTitle');

    navigationFacade.isMenuTypeLoaded$ = of(true);
    navigationFacade.menuType$ = of(LiveCountMenuType.Jobs);

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<Estimate>{ name: 'test-job' });

    fixture.detectChanges();

    expect(navigationFacadeSpy).toHaveBeenCalledWith('test-job');
  });

  [
    { isMenuTypeLoaded: true, menuType: LiveCountMenuType.Jobs, },
    { isMenuTypeLoaded: true, menuType: LiveCountMenuType.Home },
  ].forEach(({ isMenuTypeLoaded, menuType }) => {
    it(`it should set title to undefined if the menu type is not set  the estimate is not selected`, () => {
      const fixture = TestBed.createComponent(AppComponent);

      const navigationFacade = TestBed.inject(NavigationFacade);
      const navigationFacadeSpy = spyOn(navigationFacade, 'setTitle');

      navigationFacade.isMenuTypeLoaded$ = of(isMenuTypeLoaded);
      navigationFacade.menuType$ = of(menuType);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{});

      fixture.detectChanges();

      expect(navigationFacadeSpy).toHaveBeenCalledWith(undefined);
    });
  });

  it('should call initLogRocket', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const logRocketService = TestBed.inject(LogRocketService);
    const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => { });
    app.ngOnInit();
    expect(initLogRocketSpy).toHaveBeenCalled();
  });

  it('should disable gainsight tracking when logging is disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(initializeGainsightSpy).not.toHaveBeenCalled();
  });

  it('should enable gainsight tracking when logging is enabled and send user and account details to aptrinsicIdentify ', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(true);
    mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{
      name: 'Test-Name',
      email: 'Test-Email',
    });
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.license$ = of(<any>{ productSku: 'productSku' });

    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });

    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationSettingsFacade.companySettings$ = of(<any>{ region: 'region', industry: 'industry' });
    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(initializeGainsightSpy).toHaveBeenCalled();
  });
});
