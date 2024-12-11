import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';

@Component({
  selector: 'mep-takeoff-multiple-duplicate-items',
  standalone: true,
  imports: [CommonModule, DxPopupModule, TranslocoModule],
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

  private readonly estimateTakeoffFacade = inject(EstimateTakeoffFacade);

  closePopUp() {
    this.isPopUpOpen.emit(false);
  }

  onSubmit(): void {
    const selectedEstimateLineItems = this.estimateTakeoffFacade.duplicateSelectedItems().items;
    selectedEstimateLineItems.forEach((item) => {
      console.log('Selected estimate line item ' + item.itemDescription);
    });

    this.estimateTakeoffFacade.duplicateEstimateLineItems(selectedEstimateLineItems);
    this.isPopUpOpen.emit(false);
  }
}
