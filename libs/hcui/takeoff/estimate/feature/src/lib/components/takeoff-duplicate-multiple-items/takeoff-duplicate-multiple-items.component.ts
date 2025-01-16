import { Component, effect, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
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
export class TakeoffDuplicateMultipleItemsComponent implements OnChanges {
  @Input() visible: boolean;
  @Output() isPopUpOpen = new EventEmitter<boolean>();
  @Output() duplicationSuccess = new EventEmitter();

  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  private selectedEstimateLineItems: EstimateLineItem[] = [];

  MULTIPLE_VALUES_TEXT = this.translocoService.translate(
    'estimateTakeoffFeature.multipleDuplicateItems.multipleValues'
  );

  isBusy = false;
  selectedDrawingId: string;
  selectedWbsTagByTreeName: Map<string, string>;

  constructor() {
    effect(() => {
      if (this.estimateTakeoffFacade.isDuplicatedSuccessfully()) {
        this.isBusy = false;
        this.closePopUp();
        this.duplicationSuccess.emit();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.visible.currentValue) {
      // pop-up shows up
      this.selectedEstimateLineItems = this.selectedItemsSignalService.getSelectedItems();

      this.setSelectedWbsTags(this.selectedEstimateLineItems);
      this.setSelectedDrawingId(this.selectedEstimateLineItems);
    }
  }

  private setSelectedWbsTags(selectedItems: EstimateLineItem[]): void {
    this.selectedWbsTagByTreeName = new Map<string, string>();
    selectedItems.forEach((item) => {
      Object.keys(item).forEach((key) => {
        if (key.includes('workBreakdown')) {
          if (!this.selectedWbsTagByTreeName.has(key)) {
            this.selectedWbsTagByTreeName.set(key, item[key]);
          } else if (this.selectedWbsTagByTreeName.get(key) !== item[key]) {
            this.selectedWbsTagByTreeName.set(key, this.MULTIPLE_VALUES_TEXT);
          }
        }
      });
    });
  }

  private setSelectedDrawingId(selectedItems: EstimateLineItem[]): void {
    const uniqueDrawingIds: string[] = [...new Set(selectedItems.map((item) => item.drawingId))];
    this.selectedDrawingId = uniqueDrawingIds.length > 1 ? this.MULTIPLE_VALUES_TEXT : uniqueDrawingIds[0];
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isBusy = true;

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      this.selectedEstimateLineItems
    );
  }
}
