import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss'],
})
export class PriceUpdateInformationBoxComponent  {
  
  @Output() updatePricesClicked = new EventEmitter<void>();

  priceUpdateDate$ = this.applicationStateService.datePriceUpdateAvailable$;

  isPriceUpdateAvailable$ = this.applicationStateService.isPriceUpdateAvailable$;

  constructor(private applicationStateService: StateService) {
  }
}