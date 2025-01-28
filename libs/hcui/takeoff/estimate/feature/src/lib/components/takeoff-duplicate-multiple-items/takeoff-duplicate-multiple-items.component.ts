import { ChangeDetectorRef, Component, effect, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { SharedDrawingsFeatureModule } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';

import { Component, computed, effect, EventEmitter, inject, input, Output } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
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
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private selectedEstimateLineItems = computed<EstimateLineItem[]>(() =>
    this.selectedItemsSignalService.getSelectedItems()
  );

  private readonly MULTIPLE_VALUES = 'Multiple Values';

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

  constructor( private cd: ChangeDetectorRef ) {
    effect(() => {
      if (this.estimateTakeoffFacade.isDuplicatedSuccessfully()) {
        this.isBusy = false;
        this.closePopUp();
        this.duplicationSuccess.emit();
      }
      if(this.estimateTakeoffFacade.isDuplicatedFailure()){
        this.isBusy = false;
        this.cd.markForCheck();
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
            selectedWbsTagByTreeName.set(key, this.MULTIPLE_VALUES);
          }
        }
      });
    });
    return selectedWbsTagByTreeName;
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

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      this.selectedEstimateLineItems()
    );
  }
}
