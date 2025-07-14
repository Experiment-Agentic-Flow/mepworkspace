import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationSkipped, Router, RouterEvent } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TakeoffReplaceItemComponent } from '../../components/takeoff-audit-trail-item-replace/takeoff-audit-trail-item-replace.component';
import { AdaptiveLayoutTakeoffContainerComponent } from '../../components/adaptive-layout-takeoff-container/adaptive-layout-takeoff-container.component';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { SplitWindowDrawingFacade } from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TakeoffToolbarItemsService } from '@hcworkspace/takeoff/estimate/data-access';

describe('EstimateTakeoffComponent', () => {
  let fixture: ComponentFixture<EstimateTakeoffComponent>;
  let component: EstimateTakeoffComponent;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let splitWindowDrawingFacadeMock: Partial<SplitWindowDrawingFacade>;
  let featureFlagsApiMock: Partial<FeatureFlagsApi>;
  let takeoffToolbarItemsServiceMock: Partial<TakeoffToolbarItemsService>;
  let routerEvents$: BehaviorSubject<any>;

  let router;
  const routerEvent$ = new BehaviorSubject<RouterEvent>(null);
  let isWindowDrawingDetached$: BehaviorSubject<boolean>;

  beforeEach(() => {
    routerEvents$ = new BehaviorSubject<any>(null);
    const coreTakeoffFacade = MockService(CoreTakeoffFacade, { takeoffStarted$: of() });

    isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);
    splitWindowDrawingFacadeMock = {
      isWindowDrawingDetached$: isWindowDrawingDetached$.asObservable(),
      selectAnnotationByEstimateLineItemId: jest.fn(),
    };

    featureFlagsApiMock = {
      getFlagStatus: () => signal(true),
    };

    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    takeoffToolbarItemsServiceMock = {
      showHvacTakeoff: signal(true),
      showAssembliesTakeoff: signal(false),
      showEstimateAssembliesTakeoff: signal(true),
      showRecommendedTakeoff: signal(false),
      designationsEnabled: signal(true),
      isAutoFittingsEnabled: signal(false),
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        EstimateTakeoffComponent,
        MockComponent(AdaptiveLayoutTakeoffContainerComponent),
        MockComponent(TakeoffReplaceItemComponent),
      ],
      providers: [
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacadeMock },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        { provide: DrawingsApi, useValue: MockService(DrawingsApi) },
        { provide: EstimatesApi, useValue: MockService(EstimatesApi) },
        { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
      ],
    })
      .overrideComponent(EstimateTakeoffComponent, {
        set: {
          providers: [
            {
              provide: CoreTakeoffFacade,
              useFactory: () => coreTakeoffFacade,
            },
          ],
        },
      })

      .compileComponents();

    router = TestBed.inject(Router);
    jest.spyOn(router, 'events', 'get').mockReturnValue(routerEvent$.asObservable());
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function initComponent() {
    // Ensure injection context for takeUntilDestroyed
    TestBed.runInInjectionContext(() => {
      fixture = TestBed.createComponent(EstimateTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  }
  it('should create', () => {
    TestBed.runInInjectionContext(() => {
      initComponent();
      expect(component).toBeTruthy();
    });
  });

  //  it('should set activeBottomPanel to AuditTrail on NavigationSkipped event', () => {
  //   initComponent();
  //   component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;
  //   fixture.detectChanges();
  //   routerEvents$.next(new NavigationSkipped(1, '/estimate-takeoff', 'Already on the page'));
  //   expect(component.activeBottomPanel).toBe(0); // 0 = TakeoffBottomPanelType.AuditTrail
  // });
  describe('TakeoffToolbarItemsService properties', () => {
    it('should return showHvacTakeoff with correct value from takeoffToolbarItemsService ', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        expect(component.showHvacTakeoff).toBe(true);
      });
    });

    it('should return showAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        expect(component.showAssembliesTakeoff).toBe(false);
      });
    });

    it('should return showEstimateAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        expect(component.showEstimateAssembliesTakeoff).toBe(true);
      });
    });

    it('should return showRecommendedTakeoff with correct value from takeoffToolbarItemsService ', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        expect(component.showRecommendedTakeoff).toBe(false);
      });
    });
    it('should return designationsEnabled with correct value from takeoffToolbarItemsService ', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        expect(component.designationsEnabled).toBe(true);
      });
    });
    it('should return isAutoFittingsEnabled with correct value from takeoffToolbarItemsService ', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        expect(component.isAutoFittingsEnabled).toBe(false);
      });
    });
  });
  describe('Linked Takeoff', () => {
    [
      { isLinked: true, isDisabled: true },
      { isLinked: true, isDisabled: true },
    ].forEach((testCase) => {
      it(`should disable Graphical Takeoff when takeoff is started and linked is ${testCase.isLinked} `, () => {
        TestBed.runInInjectionContext(() => {
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.takeoffStarted$ = of({ isLinked: testCase.isLinked } as ActiveTakeoff);
          initComponent();
          expect(component.disableTakeoff).toBe(testCase.isDisabled);
        });
      });
    });
  });

  describe('toggleSeparateWindowsMode', () => {
    it('should allow toggling of separate windows mode', (done) => {
      TestBed.runInInjectionContext(() => {
        jest.spyOn(featureFlagsApiMock, 'getFlagStatus').mockReturnValue(signal(true));
        component.toggleSeparateWindowsMode(true);
        component.isSplitAuditTrailMode$.subscribe((mode) => {
          expect(mode).toBe(true);
          done();
        });
      });
    });
  });

  describe('onReplacementSuccess', () => {
    it('should call loadCustomItems when the replacement is successful', () => {
      TestBed.runInInjectionContext(() => {
        const spy = jest.spyOn(customItemsTakeoffFacade, 'loadCustomItems');
        initComponent();
        component.onReplacementSuccess();
        expect(spy).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('onTakeoffToolbarMenuClicked', () => {
    [
      TakeoffBottomPanelType.Assemblies,
      TakeoffBottomPanelType.AuditTrail,
      TakeoffBottomPanelType.CustomItem,
      TakeoffBottomPanelType.EstimateAssemblies,
      TakeoffBottomPanelType.Favorites,
      TakeoffBottomPanelType.HVAC,
      TakeoffBottomPanelType.Library,
      TakeoffBottomPanelType.Recommended,
    ].forEach((testCase) => {
      it(`should set the ${testCase} bottom panel`, () => {
        TestBed.runInInjectionContext(() => {
          component.activeBottomPanel = undefined;
          component.onTakeoffToolbarMenuClicked(testCase);
          expect(component.activeBottomPanel).toBe(testCase);
        });
      });
    });
  });

  describe('onSelectItemIdFromAuditTrail', () => {
    it('should forward valid item ID to splitWindowDrawingFacade', () => {
      TestBed.runInInjectionContext(() => {
        const testId = 'test-item-123';
        initComponent();
        component.onSelectItemIdFromAuditTrail(testId);
        expect(splitWindowDrawingFacadeMock.selectAnnotationByEstimateLineItemId).toHaveBeenCalledWith(testId);
        expect(splitWindowDrawingFacadeMock.selectAnnotationByEstimateLineItemId).toHaveBeenCalledTimes(1);
      });
    });

    ['', null, undefined].forEach((testCase) => {
      it(`should not call selectAnnotationByEstimateLineItemId when ID is ${JSON.stringify(testCase)}`, () => {
        TestBed.runInInjectionContext(() => {
          component.onSelectItemIdFromAuditTrail(testCase);
          expect(splitWindowDrawingFacadeMock.selectAnnotationByEstimateLineItemId).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('routing', () => {
    it('should set activeBottomPanel with AuditTrail when navigating to the route with the path: /estimate-takeoff', () => {
      TestBed.runInInjectionContext(() => {
        initComponent();
        component.activeBottomPanel = TakeoffBottomPanelType.CustomItem;
        fixture.detectChanges();
        const navigationSkippedEvent = new NavigationSkipped(1, '/estimate-takeoff', 'Already on the page');
        routerEvent$.next(navigationSkippedEvent);
        expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
      });
    });
  });

  describe('Split window mode', () => {
    it('should set isSplitAuditTrailMode$ to true', (done) => {
      TestBed.runInInjectionContext(() => {
        jest.spyOn(featureFlagsApiMock, 'getFlagStatus').mockReturnValue(signal(true));
        initComponent();
        isWindowDrawingDetached$.next(true);
        fixture.detectChanges();
        component.isSplitAuditTrailMode$.subscribe((mode) => {
          expect(mode).toBe(true);
          done();
        });
      });
    });
  });
});
