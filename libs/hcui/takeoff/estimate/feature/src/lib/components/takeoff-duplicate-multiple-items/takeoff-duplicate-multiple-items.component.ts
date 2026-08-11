import {
  Component,
  computed,
  effect,
  EventEmitter,
  inject,
  input,
  Output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-takeoff-duplicate-multiple-items',
  imports: [
    WbsSelectComponent,
    DxPopupModule,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedDrawingsFeatureModule,
  ],
  templateUrl: './takeoff-duplicate-multiple-items.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  isLineItemError = computed<boolean>(() => this.estimateTakeoffFacade.isLineItemError());

  readonly selectedDrawingId = computed<string>(() => {
    if (this.visible()) {
      return this.setSelectedDrawingId(this.selectedItemsSignalService.getSelectedItems());
    }
  });

  private readonly wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi.estimateWbsTreeList();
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
        const selectedWbsTags = this.takeoffWbsService.getWbsTagsForLineItems(
          this.selectedItemsSignalService.getSelectedItems(),
          this.wbsTreeList()
        );
        this.hcuiWbsApi.setSelectedTags(selectedWbsTags);
      }
    });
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

    const selectedTags = this.hcuiWbsApi.selectedTags();
    const selectEstimateLineItems = this.selectedItemsSignalService.getSelectedItems();

    selectEstimateLineItems.forEach((item) => {
      this.takeoffWbsService.setWbsPropertiesForLineItem(item, selectedTags);
    });

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      selectEstimateLineItems
    );
  }

  onDrawingSelectionChanged(selectedDrawing: Drawing) {
    this.selectedItemsSignalService.getSelectedItems().forEach((item) => {
      item.drawingId = selectedDrawing.id;
    });
  }
}
