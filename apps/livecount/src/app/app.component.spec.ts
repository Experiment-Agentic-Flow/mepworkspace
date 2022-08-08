import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import {
  LogRocketService,
  MepAuthenticateFacade,
  SessionToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/navigation/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { storeStub } from 'apps/livecount/stubs/angularStubs';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, NEVER, of } from 'rxjs';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { AppComponent } from './app.component';
import { menuType } from './menu/menu-type';

const notificationsFacadeStub: NotificationsFacade = <any>{
  notificationsStatus$: of(),
};
const navigationFacadeStub = {
  menuType$: EMPTY,
  isMenuTypeLoaded$: EMPTY,
};

const estimationsFacadeStub = <EstimatesFacade>{
  selectedEstimate$: of(<Estimate>{}),
};

const licenseFacadeStub: LicenseFacade = <any>{
  license$: EMPTY,
};

const customerFacadeStub = <any>{
  customer$: of(),
};

const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
  companySettings$: of(),
};

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [AppComponent, MockComponent(LayoutComponent)],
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
              initLogRocket(): void {},
            }),
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              isTrimbleAdmin$: NEVER,
              logout() {
                return true;
              },
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight() {},
              aptrinsicIdentify() {},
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
    navigationFacade.menuType$ = of(menuType.jobs);

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<Estimate>{ name: 'test-job' });

    fixture.detectChanges();

    expect(navigationFacadeSpy).toHaveBeenCalledWith('test-job');
  });

  it('it should set user settings after the translations are loaded', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const translocoService = TestBed.inject(TranslocoService);
    translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

    const navigationFacade = TestBed.inject(NavigationFacade);
    const navigationFacadeSpy = spyOn(navigationFacade, 'setUserSettings');
    fixture.detectChanges();

    expect(navigationFacadeSpy).toHaveBeenCalled();
  });

  [
    { isMenuTypeLoaded: true, menuType: menuType.jobs },
    { isMenuTypeLoaded: true, menuType: menuType.home },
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
    const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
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
