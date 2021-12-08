import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { FlexLayoutModule } from '@angular/flex-layout';
import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of, EMPTY } from 'rxjs';
import { using } from 'jasmine-test-cases';

import { ApplicationSettingsFacade, ApplicationSettingsConfigService, ApplicationSettingsConfig } from '@hcworkspace/application-settings';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { LoggerConfigService } from '@hcworkspace/logger';
import { LogRocketService, MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { LayoutComponent } from '@hcworkspace/shared/navigation/feature';
import { LocalesRecord, CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

import { AppComponent } from './app.component';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimates/model';


@Component({ selector: 'mep-layout', template: '' })
class LayoutStubComponent { }

const appSettingsConfig: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
  regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
};

describe('AppComponent', () => {
  beforeEach(() => {
    const storeStub = {
      select: () => of(),
      dispatch: jasmine.createSpy('Store.dispatch'),
      pipe: () => of()
    };

    const appSettingsFacadeStub = <ApplicationSettingsFacade>{
      companySettings$: of(<CompanySettings>{})
    }

    const navigationFacadeStub = {
      menuType$: EMPTY,
      isMenuTypeLoaded$: EMPTY,
    };

    const projectsFacadeStub = <ProjectsFacade>{
      selectedProject$: of(<ProjectResponse>{})
    }

    const estimationsFacadeStub = <EstimatesFacade>{
      selectedEstimate$: of(<Estimate>{})
    }

    const licenseFacadeStub = <LicenseFacade>{
      featureProjects$: of(false)
    }

    const mepAuthenticateFacadeStub = <MepAuthenticateFacade>{
      isTrimbleAdmin$: of(false),
      sessionToken$: of({}),
      isLogRocketEnabled$: of(false)
    }

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientModule,
        FeatureToggleModule,
        FlexLayoutModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      declarations: [
        LayoutComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade, mepAuthenticateFacadeStub) },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimationsFacadeStub) },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) },
        { provide: ApplicationSettingsFacade, useFactory: () => MockService(ApplicationSettingsFacade, appSettingsFacadeStub) },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => MockService(AptrinsicService) },
        { provide: LoggerConfigService, useValue: {} },
        { provide: LicenseFacade, useFactory: () => MockService(LicenseFacade, licenseFacadeStub) },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void { },
            }),
        },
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

  it('should create', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('it should set title as project name if the menu type is projects', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const navigationFacade = TestBed.inject(NavigationFacade);
      const navigationFacadeSpy = spyOn(navigationFacade, 'setTitle');

      navigationFacade.isMenuTypeLoaded$ = of(true);
      navigationFacade.menuType$ = of(HcuiMenuType.Projects);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of(<ProjectResponse>{ name: 'test-project' });

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{});

      fixture.detectChanges();

      expect(navigationFacadeSpy).toHaveBeenCalledWith('test-project');
    });

    it('it should set title as estimate name if the menu type is estimates', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const navigationFacade = TestBed.inject(NavigationFacade);
      const navigationFacadeSpy = spyOn(navigationFacade, 'setTitle');

      navigationFacade.isMenuTypeLoaded$ = of(true);
      navigationFacade.menuType$ = of(HcuiMenuType.Estimates);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProject$ = of(<ProjectResponse>{});

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{ name: 'test-estimate' });

      fixture.detectChanges();

      expect(navigationFacadeSpy).toHaveBeenCalledWith('test-estimate');
    });

    using
      .cases(
        [true, HcuiMenuType.Estimates,],
        [true, HcuiMenuType.Projects],
        [true, HcuiMenuType.Home]
      )
      .it('it should set title to undefined if the menu type is not set or the project is not selected or the estimate is not selected',
        (isMenuTypeLoaded, menuType) => {
          const fixture = TestBed.createComponent(AppComponent);

          const navigationFacade = TestBed.inject(NavigationFacade);
          const navigationFacadeSpy = spyOn(navigationFacade, 'setTitle');

          navigationFacade.isMenuTypeLoaded$ = of(isMenuTypeLoaded);
          navigationFacade.menuType$ = of(menuType);

          const projectsFacade = TestBed.inject(ProjectsFacade);
          projectsFacade.selectedProject$ = of(<ProjectResponse>{});

          const estimatesFacade = TestBed.inject(EstimatesFacade);
          estimatesFacade.selectedEstimate$ = of(<Estimate>{});

          fixture.detectChanges();

          expect(navigationFacadeSpy).toHaveBeenCalledWith(undefined);
        });

    it('it should set user settings after the translations are loaded', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of(<any>{ type: 'translationLoadSuccess' });

      const navigationFacade = TestBed.inject(NavigationFacade);
      const navigationFacadeSpy = spyOn(navigationFacade, 'setUserSettings');
      fixture.detectChanges();

      expect(navigationFacadeSpy).toHaveBeenCalled();
    });

    it('it should set locale based on application settings region', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = of(<CompanySettings>{ region: 'UK' });

      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const translocoLocaleServiceSpy = spyOn(translocoLocaleService, 'setLocale');
      fixture.detectChanges();

      expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('en-GB');
    });

    it('it should set locale to en-US when unknows region is set in application settings', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = of(<CompanySettings>{});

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

    it('should enable gainsight tracking when logging is enabled', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = of(true);
      mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{
        name: 'Test-Name',
        email: 'Test-Email'
      });

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;
      subject.ngOnInit();

      expect(aptrinsicSpyOn).toHaveBeenCalled();
    });

    it('should call initLogRocket', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => { });
      app.ngOnInit();
      expect(initLogRocketSpy).toHaveBeenCalled();
    });
  });
});
