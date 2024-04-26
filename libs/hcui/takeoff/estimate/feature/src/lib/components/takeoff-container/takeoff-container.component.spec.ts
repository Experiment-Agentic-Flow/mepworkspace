import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { FavoriteTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { LibraryTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffAuditTrailComponent } from '@hcworkspace/takeoff/estimate/feature';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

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

describe('TakeoffContainerComponent', () => {
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;
  let stateService: StateService;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      selectedEstimateId$: of(''),
      selectedDrawing$: of(),
      hvacIndustryEnabled$: EMPTY,
      selectedEstimate$: of({} as Estimate),
      isAssembliesTakeoffEnabled$: EMPTY,
      featureRecommendedTakeoff$: EMPTY,
      featureSaveEditedAssembly$: EMPTY,
    });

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
        { provide: StateService, useFactory: () => stateService },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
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
      const onTakeoffToolbarMenuClickedSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      component.ngOnInit();

      expect(component.activeToolbarItem).toEqual(ToolbarOptions.AuditTrail);
      expect(onTakeoffToolbarMenuClickedSpy).toHaveBeenCalledWith(TakeoffBottomPanelType.AuditTrail);
    });

    describe('showHvacTakeoff$', () => {
      it('should return true if the hvac industry enabled flag is set true and the selected estimate is of type HVAC ', () => {
        stateService.hvacIndustryEnabled$ = of(true);
        stateService.selectedEstimate$ = of({ industry: DiscriminatorIndustry.HVAC } as Estimate);

        createComponent();
        const results = [];
        component.showHvacTakeoff$.subscribe((result) => {
          results.push(result);
        });

        fixture.componentInstance.ngOnInit();
        expect(results[0]).toBe(true);
      });
    });

    describe('showAssembliesTakeoff$', () => {
      it('should return true if the assemblies takeoff flag is enabled and the selected estimate is not of type HVAC ', () => {
        stateService.isAssembliesTakeoffEnabled$ = of(true);
        stateService.selectedEstimate$ = of({ industry: DiscriminatorIndustry.Electrical } as Estimate);

        createComponent();
        const results = [];
        component.showAssembliesTakeoff$.subscribe((result) => {
          results.push(result);
        });

        fixture.componentInstance.ngOnInit();
        expect(results[0]).toBe(true);
      });
    });

    describe('showEstimateAssembliesTakeoff$', () => {
      [null, undefined].forEach((testCase) => {
        it('should not emit when selectedEstimate is not set', () => {
          stateService.selectedEstimate$ = of(testCase);
          createComponent();

          const emits = [];
          component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

          expect(emits.length).toEqual(0);
        });
      });

      [
        { isAssembliesTakeoffEnabled: false, featureSaveEditedAssembly: false },
        { isAssembliesTakeoffEnabled: false, featureSaveEditedAssembly: true },
        { isAssembliesTakeoffEnabled: true, featureSaveEditedAssembly: false },
      ].forEach((testCase) => {
        it('should emit false when the conditions for showing EstimateAssembliesTakeoff are not met', () => {
          stateService.selectedEstimate$ = of({} as Estimate);
          stateService.isAssembliesTakeoffEnabled$ = of(testCase.isAssembliesTakeoffEnabled);
          stateService.featureSaveEditedAssembly$ = of(testCase.featureSaveEditedAssembly);
          createComponent();

          const emits = [];
          component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

          expect(emits.length).toEqual(1);
          expect(emits[0]).toBeFalsy();
        });
      });

      it('should emit true when the conditions for showing EstimateAssembliesTakeoff are met', () => {
        const testSelectedEstimate = { id: '1' } as Estimate;
        stateService.selectedEstimate$ = of(testSelectedEstimate);
        stateService.isAssembliesTakeoffEnabled$ = of(true);
        stateService.featureSaveEditedAssembly$ = of(true);
        createComponent();

        const emits = [];
        component.showEstimateAssembliesTakeoff$.subscribe((result) => emits.push(result));

        expect(emits.length).toEqual(1);
        expect(emits[0]).toBeTruthy();
      });
    });

    describe('showRecommendedTakeoff$', () => {
      [
        { industry: DiscriminatorIndustry.Electrical, showRecommendedTakeoff: true, expected: true },
        { industry: DiscriminatorIndustry.Electrical, showRecommendedTakeoff: false, expected: false },
        { industry: DiscriminatorIndustry.Mechanical, showRecommendedTakeoff: true, expected: false },
      ].forEach((testCase) => {
        it(`should return ${testCase.expected} if the featureRecommendedTakeoff enabled flag is set ${testCase.showRecommendedTakeoff} and the selected estimate is of type ${testCase.industry} `, () => {
          stateService.featureRecommendedTakeoff$ = of(testCase.showRecommendedTakeoff);
          stateService.selectedEstimate$ = of({ industry: testCase.industry } as Estimate);
          createComponent();

          const results = [];
          component.showRecommendedTakeoff$.subscribe((result) => {
            results.push(result);
          });

          fixture.componentInstance.ngOnInit();
          expect(results[0]).toBe(testCase.expected);
        });
      });
    });
  });

  describe('Library', () => {
    const queryLibraryTakeoffSearchComponent = () => {
      return fixture.debugElement
        .query(By.directive(LibraryTakeoffSearchComponent))
        .injector.get(LibraryTakeoffSearchComponent);
    };

    const setupFixture = () => {
      createComponent();

      component.activePanel = TakeoffBottomPanelType.Library;
      fixture.detectChanges();
    };

    [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
      it('should toggle automatic fittings on / off based on configuration', () => {
        createComponent();

        coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as ActiveTakeoff);
        stateService.selectedDrawing$ = of({ id: 'drawing-id' } as Drawing);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.featureAutomaticFittings$ = of(testCase.autoFittingsEnabled);

        setupFixture();

        const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

        expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.autoFittingsEnabled);
      });
    });

    [
      { measureType: ItemMeasureType.Count, expectedValue: false },
      { measureType: ItemMeasureType.Length, expectedValue: true },
    ].forEach((testCase) => {
      it('should toggle automatic fittings on /off based on configuration', () => {
        createComponent();

        coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as ActiveTakeoff);
        stateService.selectedDrawing$ = of({ id: 'drawing-id' } as Drawing);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.featureAutomaticFittings$ = of(true);

        setupFixture();

        const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

        expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
      });
    });

    [
      { drawingId: 'estimate-id', expectedValue: false },
      { drawingId: 'drawing-id', expectedValue: true },
    ].forEach((testCase) => {
      it('should toggle automatic fittings on /off based on the selected drawing', () => {
        createComponent();

        coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as ActiveTakeoff);
        stateService.selectedDrawing$ = of({ id: testCase.drawingId } as Drawing);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.featureAutomaticFittings$ = of(true);

        setupFixture();

        const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

        expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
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

    it('should show favorite takeoff when the active tab is favorites', () => {
      setupFixture();

      const favorites = fixture.debugElement.query(By.directive(FavoriteTakeoffSearchComponent));
      expect(favorites).not.toBeNull();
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
      it('should toggle automatic fittings based on configuration', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as ActiveTakeoff);

        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of({ id: testCase.drawingId } as Drawing);
        stateService.selectedEstimateId$ = of(testCase.estimateId);

        stateService.featureAutomaticFittings$ = of(testCase.autoFittingsEnabled);

        setupFixture();

        const favoriteComponent = fixture.debugElement
          .query(By.directive(FavoriteTakeoffSearchComponent))
          .injector.get(FavoriteTakeoffSearchComponent);

        expect(favoriteComponent.isAutoFittingsEnabled).toEqual(testCase.expected);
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

    it('should show recommended takeoff when the active tab is Recommended', () => {
      setupFixture();

      const recommended = fixture.debugElement.query(By.directive(RecommendedTakeoffSearchComponent));
      expect(recommended).not.toBeNull();
    });
  });

  describe('Assemblies', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Assemblies;
      fixture.detectChanges();
    };
    it('should show assembly takeoff when the active tab is assembly', () => {
      setupFixture();

      const assemblies = fixture.debugElement.query(By.directive(AssemblyTakeoffSearchComponent));
      expect(assemblies).not.toBeNull();
    });
  });

  describe('Custom Items', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();
    };
    it('should show custom item takeoff when the active tab is custom-items', () => {
      setupFixture();

      const customItems = fixture.debugElement.query(By.directive(CustomItemsTakeoffSearchComponent));
      expect(customItems).not.toBeNull();
    });
  });

  describe('Estimate Assemblies', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.EstimateAssemblies;
      fixture.detectChanges();
    };
    it('should show estimate assemblies takeoff when the active tab is estimateAssemblies', () => {
      setupFixture();

      const estimateAssemblies = fixture.debugElement.query(By.directive(EstimateAssembliesTakeoffContainerComponent));
      expect(estimateAssemblies).not.toBeNull();
    });
  });

  describe('Audit Trail', () => {
    let takeoffAuditTrailComponent: TakeoffAuditTrailComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();
      takeoffAuditTrailComponent = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailComponent))
        .injector.get(TakeoffAuditTrailComponent);
    });

    it('should emit an event when duplicate item panel open status is changed from audit trail', () => {
      spyOn(component.duplicateItemPanelOpenChangeFromAuditTrail, 'emit');

      takeoffAuditTrailComponent.duplicateItemPanelOpenChange.emit();

      expect(component.duplicateItemPanelOpenChangeFromAuditTrail.emit).toHaveBeenCalled();
    });

    it('should set has graphical takeoff on audit trail grid', () => {
      expect(takeoffAuditTrailComponent.hasGraphicalTakeoff).toBeTruthy();
    });

    it('should emit selectItemIdFromAuditTrail event with the selected line item id on onSelectItemId', () => {
      const expectedId = '123456';
      fixture = TestBed.createComponent(TakeoffContainerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedItemIdSpy = spyOn(component.selectItemIdFromAuditTrail, 'emit');
      component.onSelectItemId(expectedId);

      fixture.detectChanges();

      expect(selectedItemIdSpy).toHaveBeenCalledWith(expectedId);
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
    ].forEach((testCase) => {
      it('should emit onTakeoffToolbarMenuClicked with corresponding TakeoffBottomPanelType', () => {
        createComponent();

        const onTakeoffToolbarMenuClickedSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
        component.onActiveToolbarItemChange(testCase.toolbar);

        expect(onTakeoffToolbarMenuClickedSpy).toHaveBeenCalledWith(testCase.bottomPanelType);
      });
    });
  });
});
