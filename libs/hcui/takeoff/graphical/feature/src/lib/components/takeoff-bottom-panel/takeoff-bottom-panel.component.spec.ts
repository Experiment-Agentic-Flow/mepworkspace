import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { HvacTakeoffComponent } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { LibraryTakeoffComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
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
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffBottomPanelType } from '../../models/takeoff-bottom-panel-type.model';
import { TakeoffBottomPanelComponent } from './takeoff-bottom-panel.component';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('GraphicalPanelBottomComponent', () => {
  let component: TakeoffBottomPanelComponent;
  let fixture: ComponentFixture<TakeoffBottomPanelComponent>;

  beforeEach(async () => {
    const stateServiceStub: StateService = <any>{
      featureAutomaticFittings$: of(),
      selectedDrawing$: of(),
      selectedEstimateId$: of(),
      featureDevRefactorTakeoff$: of(false),
      featureDevRefactorAssemblyTakeoff$: of(false),
    };

    const sharedTakeoffFacade = MockService(SharedTakeoffFacade, { activeTakeoff$: of({} as any) });

    await TestBed.configureTestingModule({
      declarations: [
        TakeoffBottomPanelComponent,
        SliderPanelMockComponent,
        MockComponent(TakeoffAuditTrailComponent),
        MockComponent(AssembliesTakeoffComponent),
        MockComponent(TakeoffSearchComponent),
        MockComponent(FavoritesTakeoffComponent),
        MockComponent(CustomItemsOverviewComponent),
        MockComponent(HvacTakeoffComponent),
        MockComponent(LibraryTakeoffComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SharedTakeoffFacade, useFactory: () => sharedTakeoffFacade },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should open bottom panel as default', () => {
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const sliderPanelComponent = fixture.debugElement
      .query(By.directive(SliderPanelComponent))
      .injector.get(SliderPanelComponent);
    expect(sliderPanelComponent.isOpen).toBeTruthy();
  });

  describe('Close Panel', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should emit an event when side panel close', () => {
      spyOn(component.close, 'emit');
      const sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
      sliderPanelComponent.close.emit();

      expect(component.close.emit).toHaveBeenCalledWith(true);
    });

    it('should hide bottom panel when click close button', () => {
      const sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
      sliderPanelComponent.close.emit();
      fixture.detectChanges();

      expect(sliderPanelComponent.isOpen).toBeFalsy();
    });
  });

  describe('Takeoff Refactor', () => {
    describe('Library Takeoff', () => {
      const queryLibraryTakeoffComponent = () => {
        return fixture.debugElement.query(By.directive(LibraryTakeoffComponent)).injector.get(LibraryTakeoffComponent);
      };

      const setupFixture = () => {
        const stateService = TestBed.inject(StateService);
        stateService.featureDevRefactorTakeoff$ = of(true);
        stateService.featureDevRefactorAssemblyTakeoff$ = of(true);
        fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
        component = fixture.componentInstance;
        component.activePanel = TakeoffBottomPanelType.Library;
        fixture.detectChanges();
      };

      [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
        it('should toggle automatic fittings on /off based on configuration', () => {
          const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
          sharedTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of('drawing-id');
          stateService.selectedEstimateId$ = of('estimate-id');

          stateService.featureAutomaticFittings$ = of(testCase.autoFittingsEnabled);

          setupFixture();

          const libraryTakeoffComponent = queryLibraryTakeoffComponent();

          expect(libraryTakeoffComponent.isAutoFittingsEnabled).toEqual(testCase.autoFittingsEnabled);
        });
      });

      [
        { measureType: ItemMeasureType.Count, expectedValue: false },
        { measureType: ItemMeasureType.Length, expectedValue: true },
      ].forEach((testCase) => {
        it('should toggle automatic fittings on /off based on configuration', () => {
          const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
          sharedTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of('drawing-id');
          stateService.selectedEstimateId$ = of('estimate-id');
          stateService.featureAutomaticFittings$ = of(true);

          setupFixture();

          const libraryTakeoffComponent = queryLibraryTakeoffComponent();

          expect(libraryTakeoffComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
        });
      });

      [
        { drawingId: 'estimate-id', expectedValue: false },
        { drawingId: 'drawing-id', expectedValue: true },
      ].forEach((testCase) => {
        it('should toggle automatic fittings on /off based on the selected drawing', () => {
          const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
          sharedTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as any);

          const stateService = TestBed.inject(StateService);
          stateService.selectedDrawing$ = of(testCase.drawingId);
          stateService.selectedEstimateId$ = of('estimate-id');
          stateService.featureAutomaticFittings$ = of(true);

          setupFixture();

          const libraryTakeoffComponent = queryLibraryTakeoffComponent();

          expect(libraryTakeoffComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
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

    it('should set takeoff item panel height', () => {
      expect(takeoffSearchComponent.panelHeight).toEqual('100%');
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

    it('should set assemblies takeoff item panel height', () => {
      expect(assembliesTakeoffComponent.panelHeight).toEqual('100%');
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

    it('should set favorites takeoff item panel height', () => {
      expect(favoritesTakeoffComponent.panelHeight).toEqual('100%');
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

    it('should set custom item panel height', () => {
      expect(customItemsOverviewComponent.panelHeight).toEqual('100%');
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

    it('should set duplicate top position on audit trail grid', () => {
      expect(takeoffAuditTrailComponent.duplicatePanelTopPosition).toEqual('40px');
    });

    it('should set has graphical takeoff on audit trail grid', () => {
      expect(takeoffAuditTrailComponent.hasGraphicalTakeoff).toBeTruthy();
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
});
