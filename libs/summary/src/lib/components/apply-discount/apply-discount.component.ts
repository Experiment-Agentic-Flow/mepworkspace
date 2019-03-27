import { Component, OnInit, ViewChild } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { SummaryFacade } from '../../+state/summary.facade';
import {  DxValidationGroupComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-apply-discount',
  templateUrl: './apply-discount.component.html',
  styleUrls: ['./apply-discount.component.scss']
})
export class ApplyDiscountComponent implements OnInit {

  showDialog = false;
  discountValue  = '1.0';

  @ViewChild('discountValidation') discountValidator: DxValidationGroupComponent;

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
  }

  showApplyDiscountDialog(e) {
    this.discountValue = '1.0';
    this.showDialog = true;
  }

  applyDiscount(e) {

    const result = this.discountValidator.instance.validate();
    
    if (result.isValid) {
      this.summaryFacade.bulkUpdatePricedItemDiscountMultiplier(parseFloat(this.discountValue));
      this.showDialog = false;
    }
  }

  cancelDialog(e) {
    this.showDialog = false;
  }

  get selectedItemsCount$(): Observable<number> {
    return this.summaryFacade.selectedPricedItemIds$.pipe(map(items => items.length));
  }

}
