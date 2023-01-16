import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexLayoutModule } from '@angular/flex-layout';
import { AppComponent } from './app.component';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { EMPTY, of } from 'rxjs';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('AppComponent', () => {
  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };

  let subject: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let router: Router;
  let assembliesFacade: AssembliesFacade

  beforeEach(async () => {
    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FlexLayoutModule, RouterTestingModule],
      declarations: [LayoutComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void {},
            }),
        },
        {
          provide: AssembliesFacade,
          useValue: assembliesFacade,
        },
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

  it(`should have as title 'CraftTable'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('CraftTable');
  });

  it('should call logout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout').and.callFake(() => {});
    app.logout();
    expect(logoutSpy).toHaveBeenCalled();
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

    expect(initializeGainsightSpy).toHaveBeenCalled();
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

  it('should call initLogRocket', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const logRocketService = TestBed.inject(LogRocketService);
    const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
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
    const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);
    mepAuthenticateFacade.sessionToken$ = of({
      name: 'Test-Name',
      email: 'Test-Email',
    } as SessionToken);

    fixture.detectChanges();

    expect(initLogRocketSpy).not.toHaveBeenCalled();
  });

  describe('ngOnInit', ()=> {
    it('should call clear in memory database', ()=> {      
      expect(assembliesFacade.clearInMemoryDatabase).toHaveBeenCalled();
    })
  })

});
