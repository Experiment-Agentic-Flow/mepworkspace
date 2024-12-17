import { CommonModule } from '@angular/common';
import { Component, computed, effect, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-takeoff-multiple-duplicate-items',
  standalone: true,
  imports: [CommonModule, DxPopupModule, TranslocoModule, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './takeoff-multiple-duplicate-items.component.html',
  styleUrl: './takeoff-multiple-duplicate-items.component.scss',
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TakeoffMultipleDuplicateItemsComponent {
  @Input() visible: boolean;
  @Output() isPopUpOpen = new EventEmitter<boolean>();
  @Output() duplicationSuccess = new EventEmitter();
  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  //isBusy = signal(false);

  isBusy = computed(() => {
    const isDuplicated = this.estimateTakeoffFacade.isDuplicateSuccessfully();
    if (isDuplicated) {
      console.log('Duplicated successfully');
      this.closePopUp();
      this.duplicationSuccess.emit();
    }
    return !isDuplicated && this.visible;
  });

  constructor() {
    // effect(() => {
    //   if (this.estimateTakeoffFacade.isDuplicatedSuccessfully()) {
    //     this.isBusy.set(false);
    //     this.closePopUp();
    //     this.duplicationSuccess.emit();
    //   }
    // });
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    const selectedEstimateLineItems = this.selectedItemsSignalService.getSelectedItems(); //this.estimateTakeoffFacade.selectEstimateLineItemsForDuplicate().items;
    selectedEstimateLineItems.forEach((item) => {
      console.log('Selected estimate line item ' + item.itemDescription);
    });

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      selectedEstimateLineItems
    );

    //this.isBusy.set(true);
    // this.isBusy = true;
    //this.isPopUpOpen.emit(false);
  }
}
