import { Component, EventEmitter, Output } from '@angular/core';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-price-update-information-box',
  templateUrl: './price-update-information-box.component.html',
  styleUrls: ['./price-update-information-box.component.scss'],
})
export class PriceUpdateInformationBoxComponent  {
  
  @Output() updatePrices = new EventEmitter<void>();

  priceUpdateDate$ = this.applicationStateService.datePriceUpdateAvailable$;

  constructor(private applicationStateService: StateService) {
  }
}