import { ChangeDetectorRef, Component, computed, effect, EventEmitter, inject, input, Output } from '@angular/core';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-duplicate-multiple-items',
  standalone: true,
  imports: [
    WbsSelectComponent,
    DxPopupModule,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedDrawingsFeatureModule,
  ],
  templateUrl: './takeoff-duplicate-multiple-items.component.html',
  styleUrl: './takeoff-duplicate-multiple-items.component.scss',
})
export class TakeoffDuplicateMultipleItemsComponent {
  readonly visible = input<boolean>(false);
  @Output() isPopUpOpen = new EventEmitter<boolean>();
  @Output() duplicationSuccess = new EventEmitter();

  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private readonly takeoffWbsService = inject(TakeoffWbsBuilderService);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);

  private readonly MULTIPLE_VALUES = 'Multiple Values';

  isBusy = false;

  readonly selectedDrawingId = computed<string>(() => {
    if (this.visible()) {
      return this.setSelectedDrawingId(this.selectedItemsSignalService.getSelectedItems());
    }
  });

  readonly wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi.estimateWbsTreeList();
  });

  constructor( private cd: ChangeDetectorRef ) {
    effect(() => {
      if (this.estimateTakeoffFacade.isDuplicatedSuccessfully()) {
        this.isBusy = false;
        this.closePopUp();
        this.duplicationSuccess.emit();
      }
      if(this.estimateTakeoffFacade.isLineItemError()){
        this.isBusy = false;
        this.cd.markForCheck();
      }
    });

    effect(
      () => {
        const selectedWbsTags = this.takeoffWbsService.getWbsTagsForLineItems(
          this.selectedItemsSignalService.getSelectedItems(),
          this.wbsTreeList()
        );
        this.hcuiWbsApi.setSelectedNodesExtended(selectedWbsTags);
      },
      { allowSignalWrites: true }
    );
  }

  private setSelectedDrawingId(selectedItems: EstimateLineItem[]): string {
    const uniqueDrawingIds: string[] = [...new Set(selectedItems.map((item) => item.drawingId))];
    return uniqueDrawingIds.length > 1 ? this.MULTIPLE_VALUES : uniqueDrawingIds[0];
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isBusy = true;

    const selectedNodesExtended = this.hcuiWbsApi.selectedNodesExtended();
    const selectEstimateLineItems = this.selectedItemsSignalService.getSelectedItems();
    const tagsToUpdate = selectedNodesExtended.filter(
      (node) => node.id && node.id !== this.MULTIPLE_VALUES
    );
    const tagsToRemove = selectedNodesExtended.filter((node) => !node.id);

    selectEstimateLineItems.forEach((item) => {
      this.takeoffWbsService.setWbsPropertiesForLineItem(item, tagsToUpdate);
    });
    selectEstimateLineItems.forEach((item) => {
      this.takeoffWbsService.removeWbsPropertiesForLineItem(item, tagsToRemove);
    });

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      selectEstimateLineItems
    );
  }

  onDrawingSelectionChanged(selectedDrawing) {
    this.selectedItemsSignalService.getSelectedItems().forEach((item) => {
      item.drawingId = selectedDrawing.id;
    });
  }
}
