import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { storeStub } from 'apps/livecount/stubs/angularStubs';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AppComponent } from './app.component';
import { menuType } from './menu/menu-type';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let aptrinsicService: AptrinsicService;

  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
  };

  const estimationsFacadeStub = <EstimatesFacade>{
    selectedEstimate$: of(<Estimate>{}),
  };

  beforeEach(async () => {
    aptrinsicService = MockService(AptrinsicService);
    spyOnAllFunctions(aptrinsicService);

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [AppComponent, MockComponent(LayoutComponent)],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimationsFacadeStub) },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void {},
            }),
        },
        { provide: AptrinsicService, useValue: aptrinsicService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it(`should have as title 'livecount'`, () => {
    expect(component.title).toEqual('livecount');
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

  describe('ngOnInit', () => {
    it('should call initLogRocket', () => {
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket');
      component.ngOnInit();
      expect(initLogRocketSpy).toHaveBeenCalled();
    });

    it('should initialize Aptrinsic', () => {
      component.ngOnInit();
      expect(aptrinsicService.initializeGainsight).toHaveBeenCalled();
    });
  });
});
