import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffBottomPanelComponent } from './takeoff-bottom-panel.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { ContentSearchComponent, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { GraphicalTakeoffCustomItemsOverviewComponent } from '../../containers/custom-items-overview/graphical-takeoff-custom-items-overview.component';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import {
  FavoritesTakeoffComponent,
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffAuditTrailComponent,
  TakeoffSearchComponent,
} from '@hcworkspace/hcui/estimate-takeoff/feature';
import { ItemMeasureType, TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';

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

  beforeEach(
    waitForAsync(() => {
      const contentSearchServiceStub = {
        options: {
          persistSearchState: false,
          actions: {
            addSearchItem: {},
          },
        },
        addSearchProvider() {},
        addSearchProviders() {},
      };

      const stateServiceStub = <any>{
        contentProviders$: of(),
      };
      const translocoServceStub = {
        translateObject() {},
        config: {
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };

      TestBed.configureTestingModule({
        imports: [UiCommonModule],
        declarations: [
          TakeoffBottomPanelComponent,
          MockComponent(ContentSearchComponent),
          SliderPanelMockComponent,
          MockComponent(GraphicalTakeoffCustomItemsOverviewComponent),
          MockComponent(TakeoffAuditTrailComponent),
          MockComponent(TakeoffSearchComponent),
          MockComponent(FavoritesTakeoffComponent),
        ],
        providers: [
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
          { provide: TranslocoService, useFactory: () => translocoServceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when closePanel is called', () => {
    spyOn(component.close, 'emit');

    component.closePanel();

    expect(component.close.emit).toHaveBeenCalledWith(true);
  });

  it('should set isPanelOpen to false when closePanel is called', () => {
    expect(component.isPanelOpen).toBe(true);

    component.closePanel();

    expect(component.isPanelOpen).toBe(false);
  });

  describe('onRemoveRow', () => {
    it('should emit removeRowFromAuditTrail event with the estimateLineitem', () => {
      const eventMock = <any>{
        id: '123456',
        itemDescription: 'Test description',
      };

      const removeRowFromAuditTrailSpy = spyOn(component.removeRowFromAuditTrail, 'emit');
      component.onRemoveRow(eventMock);

      fixture.detectChanges();

      expect(removeRowFromAuditTrailSpy).toHaveBeenCalledWith(eventMock);
    });
  });

  describe('custom item', () => {
    it('handleCreateCustomItem should emit createCustomItem event', () => {
      spyOn(component.createCustomItem, 'emit');

      component.handleCreateCustomItem();

      expect(component.createCustomItem.emit).toHaveBeenCalled();
    });

    it('handleCustomItemQuantityCleared should emit customItemQuantityCleared event', () => {
      spyOn(component.customItemQuantityCleared, 'emit');
      component.handleCustomItemQuantityCleared();

      fixture.detectChanges();
      expect(component.customItemQuantityCleared.emit).toHaveBeenCalled();
    });

    it('handleCustomItemDescriptionChanged should set the item description and  emit emitCustomItemChanged event', () => {
      component.customItem = <any>{ itemDescription: 'old' };
      spyOn(component, 'emitCustomItemChanged');
      component.handleCustomItemDescriptionChanged('new');

      fixture.detectChanges();

      expect(component.customItem.itemDescription).toEqual('new');
      expect(component.emitCustomItemChanged).toHaveBeenCalled();
    });

    it('handleCustomItemMeasureTypeChanged should set the measure type and  emit emitCustomItemChanged event', () => {
      component.customItem = <any>{ measureType: 'count' };
      spyOn(component, 'emitCustomItemChanged');
      component.handleCustomItemMeasureTypeChanged('length');

      fixture.detectChanges();

      expect(component.customItem.measureType).toEqual('length');
      expect(component.emitCustomItemChanged).toHaveBeenCalled();
    });

    it('emitCustomItemChanged should emit customItemChanged event if description and measureType are present', () => {
      spyOn(component.customItemChanged, 'emit');
      component.customItem = <any>{ itemDescription: 'old', measureType: 'count' };
      component.emitCustomItemChanged();
      fixture.detectChanges();
      expect(component.customItemChanged.emit).toHaveBeenCalled();
    });

    it('handleCustomItemFormSubmitted should emit customItemFormSubmitted event', () => {
      spyOn(component.customItemFormSubmitted, 'emit');

      const mockEventObject = { estimateItem: <any>{ id: 'item-id' }, nodes: <any>{} };
      component.handleCustomItemFormSubmitted(mockEventObject);

      expect(component.customItemFormSubmitted.emit).toHaveBeenCalledWith(mockEventObject);
    });

    it('handleCustomItemFormUpdated should emit customItemFormUpdated event', () => {
      spyOn(component.customItemFormUpdated, 'emit');

      const mockEstimateItem = <any>{ id: 'item-id', itemDescription: 'item' };

      component.handleCustomItemFormUpdated(mockEstimateItem);
      fixture.detectChanges();
      expect(component.customItemFormUpdated.emit).toHaveBeenCalled();
    });

    it('handleCustomItemSelected should emit customItemSelected event', () => {
      spyOn(component.customItemSelected, 'emit');

      const mockEstimateItem = <any>{ id: 'item-id', itemDescription: 'item' };

      component.handleCustomItemSelected(mockEstimateItem);
      fixture.detectChanges();
      expect(component.customItemSelected.emit).toHaveBeenCalled();
    });

    it('should emit create custom item event when create custom item cancelled', () => {
      component.activePanel = 'addCustomItem';
      component.isPanelOpen = true;
      fixture.detectChanges();

      spyOn(component.customItemFormCancelled, 'emit');
      const graphicalComponent = fixture.debugElement
        .query(By.directive(GraphicalTakeoffCustomItemsOverviewComponent))
        .injector.get(GraphicalTakeoffCustomItemsOverviewComponent);

      graphicalComponent.customItemFormCancelled.emit();

      expect(component.customItemFormCancelled.emit).toHaveBeenCalled();
    });
  });

  describe('Library Takeoff', () => {
    let takeoffSearchComponent: TakeoffSearchComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.takeoffMode = TakeoffMode.ContentSearch;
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
      spyOn(component.takeoffItemComponentReady, 'emit');

      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
        },
      };
      takeoffSearchComponent.takeoffItemComponentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffItemComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the takeoff item measure type is changed', () => {
      spyOn(component.takeoffItemMeasureTypeChanged, 'emit');

      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      takeoffSearchComponent.takeoffItemMeasureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffItemMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the takeoff item quantity is cleared', () => {
      spyOn(component.takeoffItemQuantityCleared, 'emit');

      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      takeoffSearchComponent.takeoffItemQuantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffItemQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the takeoff item is commited', () => {
      spyOn(component.takeoffItemCommitted, 'emit');

      takeoffSearchComponent.takeoffItemCommitted.emit();

      expect(component.takeoffItemCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the takeoff item is cancelled', () => {
      spyOn(component.takeoffItemCancelled, 'emit');

      takeoffSearchComponent.takeoffItemCancelled.emit();

      expect(component.takeoffItemCancelled.emit).toHaveBeenCalled();
    });
  });

  describe('Favorites Takeoff', () => {
    let favoritesTakeoffComponent: FavoritesTakeoffComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = 'favoritesTakeoff';
      fixture.detectChanges();
      favoritesTakeoffComponent = fixture.debugElement
        .query(By.directive(FavoritesTakeoffComponent))
        .injector.get(FavoritesTakeoffComponent);
    });

    it('should always show clear quantity buton on takeoff item panel', () => {
      expect(favoritesTakeoffComponent.alwaysShowClearButtonOnQuantity).toEqual(true);
    });

    it('should set takeoff item annotation group id', () => {
      component.annotationGroupId = '1';
      fixture.detectChanges();

      expect(favoritesTakeoffComponent.annotationGroupId).toEqual('1');
    });

    it('should set takeoff item panel height', () => {
      expect(favoritesTakeoffComponent.panelHeight).toEqual('100%');
    });

    it('should emit an event when the takeoff item component open change', () => {
      spyOn(component.takeoffItemOpenChange, 'emit');

      favoritesTakeoffComponent.takeoffItemOpenChange.emit(true);

      expect(component.takeoffItemOpenChange.emit).toHaveBeenCalledWith(true);
    });

    it('should emit an event when the takeoff item component is ready', () => {
      spyOn(component.takeoffItemComponentReady, 'emit');

      const takeoffAddItemComponentReadyEventArgs = <TakeoffAddItemComponentReadyEventArgs>{
        estimateLineItem: { id: '1' },
        api: {
          commit: () => {},
          cancel: () => {},
          clearItemQuantity: () => {},
        },
      };
      favoritesTakeoffComponent.takeoffItemComponentReady.emit(takeoffAddItemComponentReadyEventArgs);

      expect(component.takeoffItemComponentReady.emit).toHaveBeenCalledWith(takeoffAddItemComponentReadyEventArgs);
    });

    it('should emit an event when the takeoff item measure type is changed', () => {
      spyOn(component.takeoffItemMeasureTypeChanged, 'emit');

      const takeoffAddItemMeasureTypeEventArgs = <TakeoffAddItemMeasureTypeEventArgs>{
        estimateLineItem: { id: '1' },
        measureType: ItemMeasureType.Count,
      };
      favoritesTakeoffComponent.takeoffItemMeasureTypeChanged.emit(takeoffAddItemMeasureTypeEventArgs);

      expect(component.takeoffItemMeasureTypeChanged.emit).toHaveBeenCalledWith(takeoffAddItemMeasureTypeEventArgs);
    });

    it('should emit an event when the takeoff item quantity is cleared', () => {
      spyOn(component.takeoffItemQuantityCleared, 'emit');

      const takeoffAddItemQuantityClearedEventArgs = <TakeoffAddItemQuantityClearedEventArgs>{
        estimateLineItem: { id: '1' },
      };
      favoritesTakeoffComponent.takeoffItemQuantityCleared.emit(takeoffAddItemQuantityClearedEventArgs);

      expect(component.takeoffItemQuantityCleared.emit).toHaveBeenCalledWith(takeoffAddItemQuantityClearedEventArgs);
    });

    it('should emit an event when the takeoff item is commited', () => {
      spyOn(component.takeoffItemCommitted, 'emit');

      favoritesTakeoffComponent.takeoffItemCommitted.emit();

      expect(component.takeoffItemCommitted.emit).toHaveBeenCalled();
    });

    it('should emit an event when the takeoff item is cancelled', () => {
      spyOn(component.takeoffItemCancelled, 'emit');

      favoritesTakeoffComponent.takeoffItemCancelled.emit();

      expect(component.takeoffItemCancelled.emit).toHaveBeenCalled();
    });
  });
});
