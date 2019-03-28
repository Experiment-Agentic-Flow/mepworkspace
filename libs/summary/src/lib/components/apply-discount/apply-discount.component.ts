import { Component, OnInit, ViewChild } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { SummaryFacade } from '../../+state/summary.facade';
import {  DxValidationGroupComponent, DxNumberBoxComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-apply-discount',
  templateUrl: './apply-discount.component.html',
  styleUrls: ['./apply-discount.component.scss']
})
export class ApplyDiscountComponent implements OnInit {

  showDialog = false;
  discountValue  = '1.000';

  @ViewChild('discountValidation') discountValidator: DxValidationGroupComponent;
  @ViewChild('discountControl') discountControl: DxNumberBoxComponent;

  constructor(private summaryFacade: SummaryFacade) { }

  ngOnInit() {
    this.discountControl.format = { formatter: this.formatValue, parser: this.parseValue };
  }

  showApplyDiscountDialog(e) {
    this.discountValue = '1.000';
    this.showDialog = true;
  }

  logValue() {
    console.log(this.discountControl.text);
  }

  formatValue(value) {
    return parseFloat(value) > 0 ? String(parseFloat(value).toFixed(3)): '';
  }

  parseValue(value: string) {
    return parseFloat(value);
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
