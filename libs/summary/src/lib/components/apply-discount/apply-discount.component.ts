import { Component, OnInit, ViewChild, AfterViewInit, AfterContentInit } from '@angular/core';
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
  }

  showApplyDiscountDialog(e) {
    this.discountControl.format = { formatter: this.formatValue, parser: this.parseValue };
    this.discountValue = '1.000';
    this.showDialog = true;
  }

  formatValue(value: number) : string {
    return isNaN(value) ? '' : parseFloat(String(value)).toFixed(3);
  }

  parseValue(value: string) : number {
    return !isNaN(parseFloat(value)) ? parseFloat(value) : undefined;
  }

  applyDiscount(e) {

    const result = this.discountValidator.instance.validate();
    if (result.isValid) {
      const value = parseFloat(this.discountValue).toFixed(3);
      this.summaryFacade.bulkUpdatePricedItemDiscountMultiplier(Number(value));
      this.showDialog = false;
    }
  }

  cancelDialog(e) {
    this.showDialog = false;
  }

  deselectAllSelectedItems() {
    this.summaryFacade.updateSelectedPricedItems([]);
  }

  get selectedItemsCount$(): Observable<number> {
    return this.summaryFacade.selectedPricedItemIds$.pipe(map(items => items.length));
  }

}
