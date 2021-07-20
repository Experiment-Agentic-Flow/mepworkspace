import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TakeoffBottomPanelComponent } from './takeoff-bottom-panel.component';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { ContentSearchComponent, ContentSearchOptions, ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  forwardRef,
  Input,
  QueryList,
  TemplateRef,
} from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { GraphicalTakeoffCustomItemsOverviewComponent } from '../../containers/custom-items-overview/graphical-takeoff-custom-items-overview.component';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAuditTrailComponent } from '@hcworkspace/hcui/estimate-takeoff/feature';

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

      const mockEventObject = { estimateItem: <any>{ id: 'item-id' }, node: <any>{} };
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

  describe('content search', () => {
    it('should provide content search the specified search options', () => {
      component.searchOptions = new ContentSearchOptions();
      component.searchOptions.providers = <any>[{}]

      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options).toEqual(component.searchOptions);
    });

    it('should notify when content search is ready', () => {
      const searchOptions = new ContentSearchOptions();
      fixture.detectChanges();
      
      const emits = [];
      fixture.componentInstance.searchReady.subscribe(options => emits.push(options));

      component.onContentSearchReady(searchOptions);

      expect(emits[0]).toEqual(searchOptions);
    });
  });
});
