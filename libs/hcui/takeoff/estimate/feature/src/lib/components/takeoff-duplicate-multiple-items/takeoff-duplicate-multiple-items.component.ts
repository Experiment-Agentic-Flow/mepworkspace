import { Component, computed, effect, EventEmitter, inject, input, Output } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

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
  private readonly translocoService = inject(TranslocoService);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private selectedEstimateLineItems = computed<EstimateLineItem[]>(() =>
    this.selectedItemsSignalService.getSelectedItems()
  );

  MULTIPLE_VALUES_TEXT = this.translocoService.translate(
    'estimateTakeoffFeature.multipleDuplicateItems.multipleValues'
  );

  isBusy = false;

  selectedDrawingId = computed<string>(() => {
    if (this.visible()) {
      return this.setSelectedDrawingId(this.selectedEstimateLineItems());
    }
  });

  selectedWbsTagByTreeName = computed<Map<string, string>>(() => {
    if (this.visible()) {
      return this.setSelectedWbsTags(this.selectedEstimateLineItems());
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
  }

  private setSelectedWbsTags(selectedItems: EstimateLineItem[]): Map<string, string> {
    const selectedWbsTagByTreeName = new Map<string, string>();
    selectedItems.forEach((item) => {
      Object.keys(item).forEach((key) => {
        if (key.includes('workBreakdown')) {
          if (!selectedWbsTagByTreeName.has(key)) {
            selectedWbsTagByTreeName.set(key, item[key]);
          } else if (selectedWbsTagByTreeName.get(key) !== item[key]) {
            selectedWbsTagByTreeName.set(key, this.MULTIPLE_VALUES_TEXT);
          }
        }
      });
    });
    return selectedWbsTagByTreeName;
  }

  private setSelectedDrawingId(selectedItems: EstimateLineItem[]): string {
    const uniqueDrawingIds: string[] = [...new Set(selectedItems.map((item) => item.drawingId))];
    return uniqueDrawingIds.length > 1 ? this.MULTIPLE_VALUES_TEXT : uniqueDrawingIds[0];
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
}
