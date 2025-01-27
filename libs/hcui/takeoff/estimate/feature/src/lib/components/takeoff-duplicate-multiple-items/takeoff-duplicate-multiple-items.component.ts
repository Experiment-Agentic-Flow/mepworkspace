import { Component, computed, effect, EventEmitter, inject, input, Output } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApiService } from 'libs/hcui/wbs/data-access/src/lib/api-services/hcui-wbs-api.service';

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
  private readonly hcuiwbsApiService = inject(HcuiWbsApiService);

  private selectedEstimateLineItems = computed<EstimateLineItem[]>(() =>
    this.selectedItemsSignalService.getSelectedItems()
  );

  isBusy = false;

  readonly selectedDrawingId = computed<string>(() => {
    if (this.visible()) {
      return this.setSelectedDrawingId(this.selectedEstimateLineItems());
    }
  });

  readonly wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi.estimateWbsTreeList();
  });

  readonly selectedWbsTags = computed<WbsNodeExtended[]>(() => {
    if (this.visible()) {
      return this.takeoffWbsService.getWbsTagsForLineItems(this.selectedEstimateLineItems(), this.wbsTreeList());
    }
  });

  constructor() {
    effect(() => {
      if (this.estimateTakeoffFacade.isDuplicatedSuccessfully()) {
        this.isBusy = false;
        this.closePopUp();
        this.duplicationSuccess.emit();
      }
    });

    effect(() => {
      if (this.visible()) {
        const selectedNodesExtended = this.hcuiwbsApiService.selectedNodesExtended();
        console.log('selectedNodesExtended', selectedNodesExtended);
        const nodesToUpdate = selectedNodesExtended.filter((node) => node.id);
        const nodesToRemove = selectedNodesExtended.filter((node) => !node.id);
        this.selectedEstimateLineItems().forEach((item) => {
          this.takeoffWbsService.setWbsPropertiesForLineItem(item, nodesToUpdate);
        });
        this.selectedEstimateLineItems().forEach((item) => {
          this.takeoffWbsService.removeWbsPropertiesForLineItem(item, nodesToRemove);
        });
      }
    });
  }

  private setSelectedDrawingId(selectedItems: EstimateLineItem[]): string {
    const uniqueDrawingIds: string[] = [...new Set(selectedItems.map((item) => item.drawingId))];
    return uniqueDrawingIds.length > 1 ? this.takeoffWbsService.MULTIPLE_VALUES : uniqueDrawingIds[0];
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isBusy = true;

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      this.selectedEstimateLineItems()
    );
  }

  onDrawingSelectionChanged(selectedDrawing) {
    this.selectedEstimateLineItems().forEach((item) => {
      item.drawingId = selectedDrawing.id;
    });
  }
}
