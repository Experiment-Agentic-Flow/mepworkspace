import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HvacTakeoffComponent } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { LibraryTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  AssembliesTakeoffComponent,
  CustomItemsOverviewComponent,
  FavoritesTakeoffComponent,
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffAuditTrailComponent,
  TakeoffCommittedEventArgs,
  TakeoffSearchComponent,
} from '@hcworkspace/takeoff/estimate/feature';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';
import { TakeoffBottomPanelComponent } from './takeoff-bottom-panel.component';
import { CustomItemsTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { FavoriteTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/favorites/feature';

describe('GraphicalPanelBottomComponent', () => {
  let component: TakeoffBottomPanelComponent;
  let fixture: ComponentFixture<TakeoffBottomPanelComponent>;

  beforeEach(async () => {
    const stateServiceStub: StateService = MockService(StateService, {
      featureDevRefactorAssemblyTakeoff$: of(false),
      featureRefactorFavoriteTakeoff$: of(false),
      featureDevRefactorCustomTakeoff$: of(false),
      featureDevRefactorTakeoff$: of(false),
      selectedEstimateId$: of(''),
      selectedDrawing$: of(),
    });

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, { activeTakeoff$: of({} as any) });

    await TestBed.configureTestingModule({
      declarations: [
        TakeoffBottomPanelComponent,
        MockComponent(TakeoffAuditTrailComponent),
        MockComponent(AssembliesTakeoffComponent),
        MockComponent(TakeoffSearchComponent),
        MockComponent(FavoritesTakeoffComponent),
        MockComponent(CustomItemsOverviewComponent),
        MockComponent(HvacTakeoffComponent),
        MockComponent(LibraryTakeoffSearchComponent),
        MockComponent(CustomItemsTakeoffSearchComponent),
        MockComponent(FavoriteTakeoffSearchComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Takeoff Refactor', () => {
    describe('Library Takeoff', () => {
      const queryLibraryTakeoffSearchComponent = () => {
        return fixture.debugElement
          .query(By.directive(LibraryTakeoffSearchComponent))
          .injector.get(LibraryTakeoffSearchComponent);
      };

      const setupFixture = () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.featureDevRefactorAssemblyTakeoff$ = of(true);
        stateService.featureDevRefactorCustomTakeoff$ = of(false);
        fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
        component = fixture.componentInstance;
        component.activePanel = TakeoffBottomPanelType.Library;
        fixture.detectChanges();
      };

      [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
        it('should toggle automatic fittings on / off based on configuration', () => {
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of('drawing-id');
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
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of('drawing-id');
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
          const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of(testCase.drawingId);
          stateService.selectedEstimateId$ = of('estimate-id');
          stateService.featureAutomaticFittings$ = of(true);

          setupFixture();

          const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

          expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
        });
      });
    });

    describe('Favorite Refactor', () => {
      const setupFixture = () => {
        fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
        component = fixture.componentInstance;
        component.activePanel = TakeoffBottomPanelType.Favorites;
        fixture.detectChanges();
      };

      it('should show the new favorite takeoff container when the feature flag is enabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureRefactorFavoriteTakeoff$ = of(true);
        setupFixture();

        const favorites = fixture.debugElement.query(By.directive(FavoriteTakeoffSearchComponent));
        expect(favorites).not.toBeNull();
      });

      it('should show the old favorite takeoff container when the feature flag is disabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureRefactorFavoriteTakeoff$ = of(false);
        setupFixture();

        const favorites = fixture.debugElement.query(By.directive(FavoritesTakeoffComponent));
        expect(favorites).not.toBeNull();
      });

      it('should NOT show the new favorite takeoff container when the feature flag is disabled', () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureRefactorFavoriteTakeoff$ = of(false);
        setupFixture();

        const favorites = fixture.debugElement.query(By.directive(FavoriteTakeoffSearchComponent));
        expect(favorites).toBeNull();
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
          coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of(testCase.drawingId);
          stateService.selectedEstimateId$ = of(testCase.estimateId);
          stateService.featureRefactorFavoriteTakeoff$ = of(true);

          stateService.featureAutomaticFittings$ = of(testCase.autoFittingsEnabled);

          setupFixture();

          const favoriteComponent = fixture.debugElement
            .query(By.directive(FavoriteTakeoffSearchComponent))
            .injector.get(FavoriteTakeoffSearchComponent);

          expect(favoriteComponent.isAutoFittingsEnabled).toEqual(testCase.expected);
        });
      });
    });
  });

  describe('Library Takeoff', () => {
    let takeoffSearchComponent: TakeoffSearchComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Library;
      fixture.detectChanges();
      takeoffSearchComponent = fixture.debugElement
        .query(By.directive(TakeoffSearchComponent))
        .injector.get(TakeoffSearchComponent);
    });

    it('should always show clear quantity buton on takeoff item panel', () => {
      expect(takeoffSearchComponent.alwaysShowClearButtonOnQuantity).toEqual(true);
    });

    it('should set takeoff item annotation group id', () => {
      component.annotationGroupId = '1';
      fixture.detectChanges();

      expect(takeoffSearchComponent.annotationGroupId).toEqual('1');
    });

    it('should emit an event when the takeoff item component is ready', () => {
      spyOn(component.takeoffPanelComponentReady, 'emit');

      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
          closeTakeoffPanel: () => {},
        },
      };
      takeoffSearchComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the takeoff item measure type is changed', () => {
      spyOn(component.takeoffMeasureTypeChanged, 'emit');

      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      takeoffSearchComponent.takeoffMeasureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the takeoff item quantity is cleared', () => {
      spyOn(component.takeoffQuantityCleared, 'emit');

      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      takeoffSearchComponent.takeoffQuantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the takeoff item is commited', () => {
      let takeoffCommittedEventArgs: TakeoffCommittedEventArgs = {
        shouldSaveAnnotation: true,
      };
      spyOn(component.takeoffCommitted, 'emit');

      takeoffSearchComponent.takeoffCommitted.emit(takeoffCommittedEventArgs);

      expect(component.takeoffCommitted.emit).toHaveBeenCalledWith(takeoffCommittedEventArgs);
    });

    it('should emit an event when the takeoff item is cancelled', () => {
      spyOn(component.takeoffCancelled, 'emit');

      takeoffSearchComponent.takeoffCancelled.emit();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });

    it('should show automatic fittings toggle on takeoff item panel', () => {
      expect(takeoffSearchComponent.showAutomaticFittings).toEqual(true);
    });
  });

  describe('Assemblies Takeoff', () => {
    let assembliesTakeoffComponent: AssembliesTakeoffComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Assemblies;
      fixture.detectChanges();
      assembliesTakeoffComponent = fixture.debugElement
        .query(By.directive(AssembliesTakeoffComponent))
        .injector.get(AssembliesTakeoffComponent);
    });

    it('should always show clear quantity buton on takeoff item panel', () => {
      expect(assembliesTakeoffComponent.alwaysShowClearButtonOnQuantity).toEqual(true);
    });

    it('should set assemblies takeoff item annotation group id', () => {
      component.annotationGroupId = '1';
      fixture.detectChanges();

      expect(assembliesTakeoffComponent.annotationGroupId).toEqual('1');
    });

    it('should show automatic fittings toggle on takeoff item panel', () => {
      expect(assembliesTakeoffComponent.showAutomaticFittings).toEqual(true);
    });

    it('should set assemblies takeoff item is quantity read only', () => {
      component.isQuantityReadOnly = true;
      fixture.detectChanges();

      expect(assembliesTakeoffComponent.isQuantityReadOnly).toEqual(true);
    });

    it('should emit an event when the assemblies takeoff item component open change', () => {
      spyOn(component.takeoffPanelOpenChange, 'emit');

      assembliesTakeoffComponent.takeoffPanelOpenChange.emit(true);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the assemblies takeoff item component is ready', () => {
      spyOn(component.takeoffPanelComponentReady, 'emit');

      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
          closeTakeoffPanel: () => {},
        },
      };
      assembliesTakeoffComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the assemblies takeoff item measure type is changed', () => {
      spyOn(component.takeoffMeasureTypeChanged, 'emit');

      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      assembliesTakeoffComponent.takeoffMeasureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the assemblies takeoff item quantity is cleared', () => {
      spyOn(component.takeoffQuantityCleared, 'emit');

      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      assembliesTakeoffComponent.takeoffQuantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the assemblies takeoff item is commited', () => {
      spyOn(component.takeoffCommitted, 'emit');

      assembliesTakeoffComponent.takeoffCommitted.emit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the assemblies takeoff item is cancelled', () => {
      spyOn(component.takeoffCancelled, 'emit');

      assembliesTakeoffComponent.takeoffCancelled.emit();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });
  });

  describe('Favorites Takeoff', () => {
    let favoritesTakeoffComponent: FavoritesTakeoffComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Favorites;
      fixture.detectChanges();
      favoritesTakeoffComponent = fixture.debugElement
        .query(By.directive(FavoritesTakeoffComponent))
        .injector.get(FavoritesTakeoffComponent);
    });

    it('should always show clear quantity buton on takeoff item panel', () => {
      expect(favoritesTakeoffComponent.alwaysShowClearButtonOnQuantity).toEqual(true);
    });

    it('should set favorites takeoff item annotation group id', () => {
      component.annotationGroupId = '1';
      fixture.detectChanges();

      expect(favoritesTakeoffComponent.annotationGroupId).toEqual('1');
    });

    it('should emit an event when the favorites takeoff item component open change', () => {
      spyOn(component.takeoffPanelOpenChange, 'emit');

      favoritesTakeoffComponent.takeoffPanelOpenChange.emit(true);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the favorites takeoff item component is ready', () => {
      spyOn(component.takeoffPanelComponentReady, 'emit');

      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
          closeTakeoffPanel: () => {},
        },
      };
      favoritesTakeoffComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the favorites takeoff item measure type is changed', () => {
      spyOn(component.takeoffMeasureTypeChanged, 'emit');

      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      favoritesTakeoffComponent.takeoffMeasureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the favorites takeoff item quantity is cleared', () => {
      spyOn(component.takeoffQuantityCleared, 'emit');

      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      favoritesTakeoffComponent.takeoffQuantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the favorites takeoff item is commited', () => {
      spyOn(component.takeoffCommitted, 'emit');

      favoritesTakeoffComponent.takeoffCommitted.emit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the favorites takeoff item is cancelled', () => {
      spyOn(component.takeoffCancelled, 'emit');

      favoritesTakeoffComponent.takeoffCancelled.emit();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });

    it('should show automatic fittings toggle on takeoff item panel', () => {
      expect(favoritesTakeoffComponent.showAutomaticFittings).toEqual(true);
    });
  });

  describe('Custom item Create and Takeoff', () => {
    let customItemsOverviewComponent: CustomItemsOverviewComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();
      customItemsOverviewComponent = fixture.debugElement
        .query(By.directive(CustomItemsOverviewComponent))
        .injector.get(CustomItemsOverviewComponent);
    });

    it('should always show clear quantity buton on custom item panel', () => {
      expect(customItemsOverviewComponent.alwaysShowClearButtonOnQuantity).toEqual(true);
    });

    it('should set custom item annotation group id', () => {
      component.annotationGroupId = '1';
      fixture.detectChanges();

      expect(customItemsOverviewComponent.annotationGroupId).toEqual('1');
    });

    it('should emit an event when the cutom item component open change', () => {
      spyOn(component.takeoffPanelOpenChange, 'emit');

      customItemsOverviewComponent.takeoffPanelOpenChange.emit(true);

      expect(component.takeoffPanelOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the cutom item component is ready', () => {
      spyOn(component.takeoffPanelComponentReady, 'emit');

      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
          closeTakeoffPanel: () => {},
        },
      };
      customItemsOverviewComponent.takeoffPanelComponentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffPanelComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the custom item measure type is changed', () => {
      spyOn(component.takeoffMeasureTypeChanged, 'emit');

      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      customItemsOverviewComponent.takeoffMeasureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the custom item quantity is cleared', () => {
      spyOn(component.takeoffQuantityCleared, 'emit');

      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      customItemsOverviewComponent.takeoffQuantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the custom item is commited', () => {
      spyOn(component.takeoffCommitted, 'emit');

      customItemsOverviewComponent.takeoffCommitted.emit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the custom item is cancelled', () => {
      spyOn(component.takeoffCancelled, 'emit');

      customItemsOverviewComponent.takeoffCancelled.emit();

      expect(component.takeoffCancelled.emit).toHaveBeenCalled();
    });

    it('should show automatic fittings toggle on takeoff item panel', () => {
      expect(customItemsOverviewComponent.showAutomaticFittings).toEqual(true);
    });
  });

  describe('Audit Trail', () => {
    let takeoffAuditTrailComponent: TakeoffAuditTrailComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();
      takeoffAuditTrailComponent = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailComponent))
        .injector.get(TakeoffAuditTrailComponent);
    });

    it('should emit an event when row removed from audit trail', () => {
      spyOn(component.removeRowFromAuditTrail, 'emit');

      takeoffAuditTrailComponent.removeRow.emit();

      expect(component.removeRowFromAuditTrail.emit).toHaveBeenCalled();
    });

    it('should emit an event when duplicate item panel open status is changed from audit trail', () => {
      spyOn(component.duplicateItemPanelOpenChangeFromAuditTrail, 'emit');

      takeoffAuditTrailComponent.duplicateItemPanelOpenChange.emit();

      expect(component.duplicateItemPanelOpenChangeFromAuditTrail.emit).toHaveBeenCalled();
    });

    it('should set has graphical takeoff on audit trail grid', () => {
      expect(takeoffAuditTrailComponent.hasGraphicalTakeoff).toBeTruthy();
    });

    [
      { isOpen: false, lineItem: <EstimateLineItem>{ id: '12384' }, isAnnotationDetailsPanelVisible: false },
      { isOpen: true, lineItem: <EstimateLineItem>{ id: '987634' }, isAnnotationDetailsPanelVisible: false },
    ].forEach((testCase) => {
      it('should emit an event when annotation link snackbar open status is changed from audit trail', () => {
        fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const linkAnnotationSpy = spyOn(component.linkAnnotationChanged, 'emit');
        component.onLinkChange(testCase);

        fixture.detectChanges();

        expect(linkAnnotationSpy).toHaveBeenCalledOnceWith(testCase);
      });
    });
  });

  it('should emit selectItemIdFromAuditTrail event with the selected line item id on onSelectItemId', () => {
    const eventMock = <any>{
      id: '123456',
    };
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedItemIdSpy = spyOn(component.selectItemIdFromAuditTrail, 'emit');
    component.onSelectItemId(eventMock);

    fixture.detectChanges();

    expect(selectedItemIdSpy).toHaveBeenCalledWith(eventMock);
  });

  describe('onLinkChange', () => {
    it('should emit linkAnnotationChanged event with the linkSnackBarDetails', () => {
      const linkSnackBarDetailsMock = <any>{
        isOpen: true,
        lineItemId: '1235678',
        isAnnotationDetailsPanelVisible: false,
      };

      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const linkAnnotationClickSpy = spyOn(component.linkAnnotationChanged, 'emit');
      component.onLinkChange(linkSnackBarDetailsMock);

      fixture.detectChanges();

      expect(linkAnnotationClickSpy).toHaveBeenCalledWith(linkSnackBarDetailsMock);
    });
  });
});
