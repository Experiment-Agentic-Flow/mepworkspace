import { CommonModule } from '@angular/common';
import { Component, effect, EventEmitter, inject, Input, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-takeoff-duplicate-multiple-items',
  standalone: true,
  imports: [CommonModule, DxPopupModule, TranslocoModule, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './takeoff-duplicate-multiple-items.component.html',
  styleUrl: './takeoff-duplicate-multiple-items.component.scss',
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TakeoffDuplicateMultipleItemsComponent {
  @Input() visible: boolean;
  @Output() isPopUpOpen = new EventEmitter<boolean>();
  @Output() duplicationSuccess = new EventEmitter();
  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);
  private readonly estimateApi = inject(EstimatesApi);
  private readonly selectedItemsSignalService = inject(SelectedItemsSignalService);
  isBusy = false;

  constructor() {
    effect(() => {
      if (this.estimateTakeoffFacade.isDuplicateSuccessfully()) {
        this.isBusy = false;
        this.closePopUp();
        this.duplicationSuccess.emit();
      }
    });
  }

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    this.isBusy = true;
    const selectedEstimateLineItems = this.selectedItemsSignalService.getSelectedItems();

    this.estimateTakeoffFacade.duplicateEstimateLineItems(
      this.estimateApi.selectedEstimateId(),
      selectedEstimateLineItems
    );
  }
}
