import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AppComponent } from './app.component';
import { environment } from '../environments/environment';

describe('AppComponent', () => {
  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };

  let subject: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      declarations: [LayoutComponent],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout: () => true,
            }),
        },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket: () => {},
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
    router = TestBed.inject(Router);
    router.initialNavigation();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'ConstructionXchange'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('ConstructionXchange');
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => {});
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should call initLogRocket', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const logRocketService = TestBed.inject(LogRocketService);
    const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
    app.ngOnInit();
    expect(initLogRocketSpy).toHaveBeenCalled();
  });

  it('should disable gainsight tracking when logging is disabled and sessionToken  is not set', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

    const aptrinsicService = TestBed.inject(AptrinsicService);
    const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');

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
    const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');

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
    const initializeGainsightSpy = spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(initializeGainsightSpy).toHaveBeenCalledWith(environment.aptrinsicKey);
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
});
