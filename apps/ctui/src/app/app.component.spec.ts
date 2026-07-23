import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { AppComponent } from './app.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { environment } from '../environments/environment';

describe('AppComponent', () => {
  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };

  const appSettingsFacadeStub = <ApplicationSettingsFacade>{
    applicationSettings$: of(<CompanySettings>{}),
  };

  let fixture: ComponentFixture<AppComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [LayoutComponent],
      providers: [
        {
          provide: TranslocoService,
          useFactory: () =>
            MockService(TranslocoService, {
              missingHandler: { logMissingKey: false },
              events$: of(EMPTY),
            } as any),
        },
        {
          provide: TranslocoLocaleService,
          useValue: {
            getLocale() {
              return 'en-US';
            },
            setLocale() {},
          },
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout: () => true,
            } as any),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => MockService(ApplicationSettingsFacade, appSettingsFacadeStub),
        },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void {},
            }),
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
    TestBed.overrideComponent(AppComponent, {
      set: {
        imports: [],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    router = TestBed.inject(Router);
    router.initialNavigation();

    const linkElement = document.createElement('link');
    document.getElementById = jest.fn().mockReturnValue(linkElement);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'CraftTable'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('CraftTable');
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = jest.spyOn(mepAuthenticateFacade, 'logout');
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should disable gainsight tracking when logging is disabled and sessionToken  is not set', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const initializeGainsightSpy = jest.spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(initializeGainsightSpy).not.toHaveBeenCalled();
  });
  it('should disable gainsight tracking when logging is disabled and sessionToken  is set', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const initializeGainsightSpy = jest.spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(initializeGainsightSpy).not.toHaveBeenCalled();
  });

  it('should enable gainsight tracking when logging is enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(true);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken);

    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    const initializeGainsightSpy = jest.spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(initializeGainsightSpy).toHaveBeenCalledWith(environment.aptrinsicKey);
  });

  it('it should set user settings after the translations are loaded', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const translocoService = TestBed.inject(TranslocoService);
    translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

    const navigationFacade = TestBed.inject(NavigationFacade);
    const navigationFacadeSpy = jest.spyOn(navigationFacade, 'setUserSettings');
    fixture.detectChanges();

    expect(navigationFacadeSpy).toHaveBeenCalled();
  });

  it('should call initLogRocket', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const logRocketService = TestBed.inject(LogRocketService);
    const initLogRocketSpy = jest.spyOn(logRocketService, 'initLogRocket');
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(true);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken);

    fixture.detectChanges();

    expect(initLogRocketSpy).toHaveBeenCalled();
  });

  it('should  not call initLogRocket when isLogRocketEnabled is false', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const logRocketService = TestBed.inject(LogRocketService);
    const initLogRocketSpy = jest.spyOn(logRocketService, 'initLogRocket');
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken);

    fixture.detectChanges();

    expect(initLogRocketSpy).not.toHaveBeenCalled();
  });

  it('it should set locale based on application settings region', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{ region: 'UK' });

    const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
    const translocoLocaleServiceSpy = jest.spyOn(translocoLocaleService, 'setLocale');
    fixture.detectChanges();

    expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('en-GB');
  });

  it('it should set locale to en-US when unknows region is set in application settings', () => {
    const fixture = TestBed.createComponent(AppComponent);

    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{});

    const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
    const translocoLocaleServiceSpy = jest.spyOn(translocoLocaleService, 'setLocale');
    fixture.detectChanges();

    expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('en-US');
  });
});
