import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { MockComponent, MockService } from "ng-mocks";
import { TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";
import { BehaviorSubject, EMPTY, of } from "rxjs";
import { LayoutComponent } from "@hcworkspace/shared/application/navigation/feature";
import { LogRocketService } from "@hcworkspace/shared/platform/logrocket/data-access";
import { AptrinsicService } from "@hcworkspace/shared/platform/gainsight/util";
import { NavigationStateService } from "./module-services/navigation-state.service";
import { DxSelectBoxModule, DxTemplateModule } from "devextreme-angular";
import DevExpress from "devextreme";
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;
import { Router } from "@angular/router";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

describe('AppComponent', () => {

  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let projectsFacade: SxmobileProjectsFacade;

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };
  const navigationStateServiceStub = {
    tabletView: false,
    isProjectsRoute: false,
    projectId$: new BehaviorSubject<string>('projectId'),
  };

  beforeEach(async () => {
    projectsFacade = MockService(SxmobileProjectsFacade, {
      allUserProjects$: of()
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
        DxSelectBoxModule,
        DxTemplateModule,
      ],
      declarations: [AppComponent, MockComponent(LayoutComponent)],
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
        { provide: NavigationStateService, useFactory: () => MockService<NavigationStateService>(NavigationStateService, navigationStateServiceStub) },
        { provide: SxmobileProjectsFacade, useValue: projectsFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('it should set user settings after the translations are loaded', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

    const navigationFacade = TestBed.inject(NavigationFacade);
    const navigationFacadeSpy = jest.spyOn(navigationFacade, 'setUserSettings');
    fixture.detectChanges();

    expect(navigationFacadeSpy).toHaveBeenCalled();
  });

  it('it should change Project', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

    component.changeProject({value: '4'} as ValueChangedEvent);

    expect(routerSpy).toHaveBeenCalledWith(['/projects/4']);
  });

  it('should set allUserProjectsItems$', (done) => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.allUserProjectsItems$ = of(mockProjects as ProcurementProject[]);
    component.ngOnInit();
    component.allUserProjectsItems$.subscribe((projects) => {
      expect(projects).toEqual(mockProjects);
      done();
    });
  });


  it('should set id on dx-overlay-wrapper when content is ready', () => {
    const mockAttr = jest.fn();
    const mockEvent = {
      component: {
        _popup: {
          $wrapper: () => ({
            attr: mockAttr
          })
        }
      }
    };

    component.onContentReady(mockEvent);

    expect(mockAttr).toHaveBeenCalledWith('id', 'headerDropdownOverlay');
  });

  it('should not throw error if event or popup is null or undefined', () => {
    expect(() => component.onContentReady(null)).not.toThrow();

    const mockEventWithNoPopup = { component: {} };
    expect(() => component.onContentReady(mockEventWithNoPopup)).not.toThrow();
  });
});
