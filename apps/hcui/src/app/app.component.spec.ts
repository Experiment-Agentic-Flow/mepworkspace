import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { using } from 'jasmine-test-cases';
import { MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { BehaviorSubject, EMPTY, of } from 'rxjs';

import { CompanySettings, LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/shared/application-settings/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { LoggerConfigService } from '@hcworkspace/shared/legacy/logger';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../environments/environment';
import { AppComponent } from './app.component';
import { menuType } from './menu/menu-type';

const appSettingsConfig: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB' },
};

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let navigationFacade: NavigationFacade;

  beforeEach(() => {
    const storeStub = {
      select: () => of(),
      dispatch: jasmine.createSpy('Store.dispatch'),
      pipe: () => of(),
    };

    const appSettingsFacadeStub = <ApplicationSettingsFacade>{
      applicationSettings$: of(<CompanySettings>{}),
    };

    navigationFacade = MockService(NavigationFacade, {
      menuType$: EMPTY,
      isMenuTypeLoaded$: EMPTY,
      isSidebarExpandedOverride$: EMPTY,
      isSidebarExpanded$: EMPTY,
    });
    spyOnAllFunctions(navigationFacade);

    const projectsFacadeStub = <ProjectsFacade>{
      selectedProject$: of(<ProjectResponse>{}),
    };

    const estimationsFacadeStub = <EstimatesFacade>{
      selectedEstimate$: of(<Estimate>{}),
    };

    const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
      isTrimbleAdmin$: of(false),
      sessionToken$: of({}),
      isLogRocketEnabled$: of(false),
    };

    const licenseFacadeStub = <LicenseFacade>{
      featureFlagData$: of({}),
      license$: of({}),
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientModule,
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [LayoutComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => MockService(MepAuthenticateFacade, mepAuthenticateFacadeStub),
        },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimationsFacadeStub) },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => MockService(ApplicationSettingsFacade, appSettingsFacadeStub),
        },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService) },
        {
          provide: LicenseFacade,
          useFactory: () => MockService(LicenseFacade, licenseFacadeStub),
        },
        { provide: LoggerConfigService, useValue: {} },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void {},
            }),
        },
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    const fixture = TestBed.createComponent(AppComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  function createComponent() {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('Constructor', () => {
    it('it should set title as project name if the menu type is projects', () => {
      navigationFacade.isMenuTypeLoaded$ = of(true);
      navigationFacade.menuType$ = of(menuType.projects);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ name: 'test-project' });

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{});

      createComponent();

      expect(navigationFacade.setTitle).toHaveBeenCalledWith('test-project');
    });

    it('it should set title as estimate name if the menu type is estimates', () => {
      navigationFacade.isMenuTypeLoaded$ = of(true);
      navigationFacade.menuType$ = of(menuType.estimates);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of(<ProjectResponse>{});

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{ name: 'test-estimate' });

      createComponent();

      expect(navigationFacade.setTitle).toHaveBeenCalledWith('test-estimate');
    });

    it('should set state of sidebar', () => {
      navigationFacade.isSidebarExpandedOverride$ = of(true);
      createComponent();
      expect(navigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(true);
    });

    using
      .cases([true, menuType.estimates], [true, menuType.projects], [true, menuType.home])
      .it(
        'it should set title to undefined if the menu type is not set or the project is not selected or the estimate is not selected',
        (isMenuTypeLoaded, menuType) => {
          navigationFacade.isMenuTypeLoaded$ = of(isMenuTypeLoaded);
          navigationFacade.menuType$ = of(menuType);

          const projectsFacade = TestBed.inject(ProjectsFacade);
          projectsFacade.selectedProject$ = of(<ProjectResponse>{});

          const estimatesFacade = TestBed.inject(EstimatesFacade);
          estimatesFacade.selectedEstimate$ = of(<Estimate>{});

          createComponent();

          expect(navigationFacade.setTitle).toHaveBeenCalledWith(undefined);
        }
      );

    it('it should set user settings after the translations are loaded', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of(<any>{ type: 'translationLoadSuccess', payload: { scope: null } });

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalled();
    });

    it('it should set locale based on application settings region', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{ region: 'UK' });

      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const translocoLocaleServiceSpy = spyOn(translocoLocaleService, 'setLocale');
      fixture.detectChanges();

      expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('en-GB');
    });

    it('it should set locale to en-US when unknows region is set in application settings', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{});

      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const translocoLocaleServiceSpy = spyOn(translocoLocaleService, 'setLocale');
      fixture.detectChanges();

      expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('en-US');
    });

    it('should disable gainsight tracking when logging is disabled', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(aptrinsicSpyOn).not.toHaveBeenCalled();
    });

    it(`should enable gainsight tracking with 'fullDomainCookie' set on true when logging is enabled, but only once`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = of(true);

      var sessionToken = {
        name: 'Test-Name',
        email: 'Test-Email',
        uuid: '123',
      } as SessionToken;

      mepAuthenticateFacade.sessionToken$ = new BehaviorSubject<SessionToken>(sessionToken);

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;
      subject.ngOnInit();

      expect(aptrinsicSpyOn).toHaveBeenCalledWith(environment.aptrinsicKey, null, { fullDomainCookie: true });

      aptrinsicSpyOn.calls.reset();

      sessionToken = {
        name: 'Test-Name',
        email: 'Test-Email',
        uuid: '321',
      } as SessionToken;

      (mepAuthenticateFacade.sessionToken$ as BehaviorSubject<SessionToken>).next(sessionToken);

      expect(aptrinsicSpyOn).not.toHaveBeenCalled();
    });

    it('should call initLogRocket', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
      app.ngOnInit();
      expect(initLogRocketSpy).toHaveBeenCalled();
    });
  });
});
