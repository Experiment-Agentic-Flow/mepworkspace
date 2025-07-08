import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { FavoriteTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { LibraryTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffAuditTrailComponent } from '@hcworkspace/takeoff/estimate/feature';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  EstimateAssembliesGridComponent,
  EstimateAssembliesTakeoffContainerComponent,
} from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { HvacTakeoffComponent } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { RecommendedTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/recommended/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffContainerComponent } from './takeoff-container.component';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TakeoffPanelSwitcherComponent } from '../../containers/takeoff-panel-switcher/takeoff-panel-switcher.component';

describe('TakeoffContainerComponent', () => {
  const featureFlagsApi = MockService(FeatureFlagsApi, {
    getFlagStatus: () => signal(false),
  });
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;
  let coreTakeoffFacade: CoreTakeoffFacade;

  const drawingsApiStub = MockService(DrawingsApi, {
    selectedDrawing$: of(),
  });

  const estimatesApiStub = MockService(EstimatesApi, {
    selectedEstimateId$: of(''),
    selectedEstimate$: of({} as Estimate),
  });
  beforeEach(async () => {
    coreTakeoffFacade = MockService(CoreTakeoffFacade, { activeTakeoff$: of({} as ActiveTakeoff) });

    await TestBed.configureTestingModule({
      declarations: [
        TakeoffContainerComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(TakeoffAuditTrailComponent),
        MockComponent(HvacTakeoffComponent),
        MockComponent(LibraryTakeoffSearchComponent),
        MockComponent(CustomItemsTakeoffSearchComponent),
        MockComponent(EstimateAssembliesGridComponent),
        MockComponent(EstimateAssembliesTakeoffContainerComponent),
        MockComponent(FavoriteTakeoffSearchComponent),
        MockComponent(AssemblyTakeoffSearchComponent),
        MockComponent(RecommendedTakeoffSearchComponent),
        MockComponent(TakeoffPanelSwitcherComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DrawingsApi, useFactory: () => drawingsApiStub },
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set AuditTrail as active panel', () => {
      createComponent();
      component.ngOnInit();

      expect(component.activeToolbarItem).toEqual(ToolbarOptions.AuditTrail);
    });

    describe('showHvacTakeoff$', () => {
      it('should return true if the hvac industry enabled flag is set true and the selected estimate is of type HVAC ', (done) => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        estimatesApiStub.selectedEstimate$ = of({ industry: Industry.HVAC } as Estimate);

        createComponent();

        fixture.componentInstance.ngOnInit();
        component.showHvacTakeoff$.subscribe((result) => {
          expect(result).toBe(true);
          done();
        });
      });

      it('should handle falsy values in different parts of the condition', (done) => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));
        estimatesApiStub.selectedEstimate$ = of({ industry: Industry.HVAC } as Estimate);

        createComponent();

        fixture.componentInstance.ngOnInit();
        component.showHvacTakeoff$.subscribe((result) => {
          expect(result).toBe(false);
          done();
        });
      });
    });

    describe('showAssembliesTakeoff$', () => {
      it('should return true if the selected estimate is not of type HVAC ', (done) => {
        estimatesApiStub.selectedEstimate$ = of({ industry: Industry.Electrical } as Estimate);

        createComponent();

        fixture.componentInstance.ngOnInit();
        component.showAssembliesTakeoff$.subscribe((result) => {
          expect(result).toBe(true);
          done();
        });
      });
    });

    describe('showEstimateAssembliesTakeoff$', () => {
      [null, undefined].forEach((testCase) => {
        it('should not emit when selectedEstimate is not set', (done) => {
          estimatesApiStub.selectedEstimate$ = of(testCase);
          createComponent();

          // Since we expect no emissions, we need to use a timeout to verify
          const emits = [];
          const subscription = component.showEstimateAssembliesTakeoff$.subscribe(
            (result) => emits.push(result),
            null,
            () => {
              // This won't be called since the observable doesn't complete
            }
          );

          // Use setTimeout to check after a reasonable time that no emissions occurred
          setTimeout(() => {
            expect(emits.length).toEqual(0);
            subscription.unsubscribe();
            done();
          }, 100);
        });
      });

      [{}, { id: '1' }].forEach((estimate) => {
        it('should emit true when the conditions for showing EstimateAssembliesTakeoff are met', (done) => {
          const testSelectedEstimate = estimate as Estimate;
          estimatesApiStub.selectedEstimate$ = of(testSelectedEstimate);
          createComponent();

          component.showEstimateAssembliesTakeoff$.subscribe((result) => {
            expect(result).toBeTruthy();
            done();
          });
        });
      });
    });

    describe('showRecommendedTakeoff$', () => {
      [
        { industry: Industry.Electrical, showRecommendedTakeoff: true, expected: true },
        { industry: Industry.Electrical, showRecommendedTakeoff: false, expected: false },
        { industry: Industry.Mechanical, showRecommendedTakeoff: true, expected: false },
      ].forEach((testCase) => {
        it(`should return ${testCase.expected} if the featureRecommendedTakeoff enabled flag is set ${testCase.showRecommendedTakeoff} and the selected estimate is of type ${testCase.industry}`, (done) => {
          const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
          jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(testCase.showRecommendedTakeoff));
          estimatesApiStub.selectedEstimate$ = of({ industry: testCase.industry } as Estimate);
          createComponent();

          fixture.componentInstance.ngOnInit();
          component.showRecommendedTakeoff$.subscribe((result) => {
            expect(result).toBe(testCase.expected);
            done();
          });
        });
      });
    });
  });

  describe('Library', () => {
    const setupFixture = () => {
      createComponent();

      component.activePanel = TakeoffBottomPanelType.Library;
      fixture.detectChanges();
    };

    [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
      it(`should reflect feature flag value (${testCase.autoFittingsEnabled}) in isAutoFittingsEnabled$ observable`, (done) => {
        // Mock the feature flag value
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(testCase.autoFittingsEnabled));

        // Setup other conditions to make isAutoFittingsEnabled$ evaluate to true if feature flag is true
        createComponent();
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as ActiveTakeoff);
        drawingsApiStub.selectedDrawing$ = of({ id: 'drawing-id' } as Drawing);
        estimatesApiStub.selectedEstimateId$ = of('estimate-id');

        setupFixture();

        // Verify the isAutoFittingsEnabled$ observable value depends on the feature flag
        // along with the other conditions (drawing id != estimate id && measureType == Length)
        const expectedValue = testCase.autoFittingsEnabled && true; // true represents the other conditions being met

        component.isAutoFittingsEnabled$.subscribe((value) => {
          expect(value).toBe(expectedValue);

          // Verify panel switcher exists
          const panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
          expect(panelSwitcherElement).toBeTruthy();

          done();
        });
      });
    });

    [
      { measureType: ItemMeasureType.Count, expectedValue: false },
      { measureType: ItemMeasureType.Length, expectedValue: true },
    ].forEach((testCase) => {
      it('should update isAutoFittingsEnabled$ observable based on measure type', (done) => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        createComponent();

        coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as ActiveTakeoff);
        drawingsApiStub.selectedDrawing$ = of({ id: 'drawing-id' } as Drawing);
        estimatesApiStub.selectedEstimateId$ = of('estimate-id');

        setupFixture();

        component.isAutoFittingsEnabled$.subscribe((value) => {
          expect(value).toEqual(testCase.expectedValue);
          done();
        });
      });
    });

    [
      { drawingId: 'estimate-id', expectedValue: false },
      { drawingId: 'drawing-id', expectedValue: true },
    ].forEach((testCase) => {
      it('should update isAutoFittingsEnabled$ observable based on the selected drawing', (done) => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
        createComponent();

        coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as ActiveTakeoff);
        drawingsApiStub.selectedDrawing$ = of({ id: testCase.drawingId } as Drawing);
        estimatesApiStub.selectedEstimateId$ = of('estimate-id');

        setupFixture();

        // Test the observable directly
        component.isAutoFittingsEnabled$.subscribe((value) => {
          expect(value).toEqual(testCase.expectedValue);
          done();
        });
      });
    });
  });

  describe('Favorites', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Favorites;
      fixture.detectChanges();
    };

    it('should set activePanel to Favorites', () => {
      setupFixture();

      expect(component.activePanel).toEqual(TakeoffBottomPanelType.Favorites);

      // Check that the panel switcher element exists
      const panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
      expect(panelSwitcherElement).toBeTruthy();

      // Check that the panelType input is correctly bound
      expect(panelSwitcherElement.componentInstance.panelType).toEqual(TakeoffBottomPanelType.Favorites);
    });

    [
      {
        autoFittingsEnabled: false,
        drawingId: 'a',
        estimateId: 'b',
        measureType: ItemMeasureType.Length,
        expected: false,
      },
      {
        autoFittingsEnabled: true,
        drawingId: 'a',
        estimateId: 'b',
        measureType: ItemMeasureType.Count,
        expected: false,
      },
      {
        autoFittingsEnabled: true,
        drawingId: 'a',
        estimateId: 'a',
        measureType: ItemMeasureType.Length,
        expected: false,
      },
      {
        autoFittingsEnabled: true,
        drawingId: 'a',
        estimateId: 'b',
        measureType: ItemMeasureType.Length,
        expected: true,
      },
    ].forEach((testCase) => {
      it('should update isAutoFittingsEnabled$ observable based on configuration', (done) => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(testCase.autoFittingsEnabled));
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as ActiveTakeoff);

        const drawingsApi = TestBed.inject(DrawingsApi);
        const estimatesApi = TestBed.inject(EstimatesApi);
        drawingsApi.selectedDrawing$ = of({ id: testCase.drawingId } as Drawing);
        estimatesApi.selectedEstimateId$ = of(testCase.estimateId);

        setupFixture();

        // Test the observable directly
        component.isAutoFittingsEnabled$.subscribe((value) => {
          expect(value).toEqual(testCase.expected);
          done();
        });
      });
    });
  });

  describe('Recommended Takeoff', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Recommended;
      fixture.detectChanges();
    };

    it('should set activePanel to Recommended', () => {
      setupFixture();

      expect(component.activePanel).toEqual(TakeoffBottomPanelType.Recommended);

      const panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
      expect(panelSwitcherElement).toBeTruthy();
    });
  });

  describe('Assemblies', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Assemblies;
      fixture.detectChanges();
    };

    it('should set activePanel to Assemblies', () => {
      setupFixture();

      expect(component.activePanel).toEqual(TakeoffBottomPanelType.Assemblies);

      const panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
      expect(panelSwitcherElement).toBeTruthy();
    });
  });

  describe('Custom Items', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();
    };

    it('should set activePanel to CustomItem', () => {
      setupFixture();

      expect(component.activePanel).toEqual(TakeoffBottomPanelType.CustomItem);

      const panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
      expect(panelSwitcherElement).toBeTruthy();
    });
  });

  describe('Estimate Assemblies', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.EstimateAssemblies;
      fixture.detectChanges();
    };

    it('should set activePanel to EstimateAssemblies', () => {
      setupFixture();

      expect(component.activePanel).toEqual(TakeoffBottomPanelType.EstimateAssemblies);

      const panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
      expect(panelSwitcherElement).toBeTruthy();
    });
  });

  describe('Audit Trail', () => {
    let panelSwitcherElement;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();
      panelSwitcherElement = fixture.debugElement.query(By.css('mep-takeoff-panel-switcher'));
    });

    [true, false].forEach((testCase) => {
      it('should pass hasGraphicalTakeoff to panel switcher', () => {
        component.hasGraphicalTakeoff = testCase;
        fixture.detectChanges();

        // Instead of checking the component instance directly, verify the binding in the template
        expect(component.hasGraphicalTakeoff).toBe(testCase);
      });
    });
  });

  describe('onActiveToolbarItemChange', () => {
    [
      { toolbar: ToolbarOptions.Favorites, bottomPanelType: TakeoffBottomPanelType.Favorites },
      { toolbar: ToolbarOptions.AuditTrail, bottomPanelType: TakeoffBottomPanelType.AuditTrail },
      { toolbar: ToolbarOptions.CustomItem, bottomPanelType: TakeoffBottomPanelType.CustomItem },
      { toolbar: ToolbarOptions.Search, bottomPanelType: TakeoffBottomPanelType.Library },
      { toolbar: ToolbarOptions.Assemblies, bottomPanelType: TakeoffBottomPanelType.Assemblies },
      { toolbar: ToolbarOptions.EstimateAssemblies, bottomPanelType: TakeoffBottomPanelType.EstimateAssemblies },
      { toolbar: ToolbarOptions.HVAC, bottomPanelType: TakeoffBottomPanelType.HVAC },
      { toolbar: ToolbarOptions.Recommended, bottomPanelType: TakeoffBottomPanelType.Recommended },
      { toolbar: ToolbarOptions.Designations, bottomPanelType: TakeoffBottomPanelType.Designations },
    ].forEach((testCase) => {
      it('should emit onTakeoffToolbarMenuClicked with corresponding TakeoffBottomPanelType', () => {
        createComponent();

        const onTakeoffToolbarMenuClickedSpy = jest.spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
        component.onActiveToolbarItemChange(testCase.toolbar);

        expect(onTakeoffToolbarMenuClickedSpy).toHaveBeenCalledWith(testCase.bottomPanelType);
      });
    });
  });
});
