import { Component } from '@angular/core';
import { PriceFileProcessingFacade } from '@hcworkspace/sxui/price-file-processing/data-access';
import { PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';

@Component({
  selector: 'mep-price-file-processing',
  templateUrl: './price-file-processing.component.html',
  styleUrls: ['./price-file-processing.component.scss'],
  standalone: false,
})
export class PriceFileProcessingComponent {
  constructor(private priceFileProcessingFacade: PriceFileProcessingFacade) {}

  onUploadClick() {
    const priceFileUploadPopupRequest: PriceFileUploadPopupRequest = {
      flag: true,
    };
    this.priceFileProcessingFacade.openPriceFileUploadPopUp(priceFileUploadPopupRequest);
  }
}
