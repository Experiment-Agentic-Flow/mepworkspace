import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { MockService } from "ng-mocks";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";
import { EMPTY, of } from "rxjs";
import { LayoutComponent } from "@hcworkspace/shared/application/navigation/feature";
import { LogRocketService } from "@hcworkspace/shared/platform/logrocket/data-access";
import { AptrinsicService } from "@hcworkspace/shared/platform/gainsight/util";

describe('AppComponent', () => {
  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, RouterTestingModule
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
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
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
});
