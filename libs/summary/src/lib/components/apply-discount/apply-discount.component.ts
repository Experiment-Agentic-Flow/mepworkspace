import { Component, OnInit, ViewChild, AfterViewInit, AfterContentInit, HostListener, Input } from '@angular/core';
import { map, takeWhile } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { SummaryFacade } from '../../+state/summary.facade';
import {  DxValidationGroupComponent, DxNumberBoxComponent } from 'devextreme-angular';
import { Key } from 'ts-key-enum'
import { watch } from 'rxjs-watcher';
import { TakeoffSummaryModel } from '../../models/takeoff-summary.model';
import { PricedItem } from '../../models/priced-item.model';

@Component({
  selector: 'mep-apply-discount',
  templateUrl: './apply-discount.component.html',
  styleUrls: ['./apply-discount.component.scss']
})
export class ApplyDiscountComponent implements OnInit {
  @Input() selectedPricedItemsList: PricedItem[];
  showDialog = false;
  discountValue  = '1.000';
  alive: boolean;
  @ViewChild('discountValidation', { static: false }) discountValidator: DxValidationGroupComponent;
  @ViewChild('discountControl', { static: false }) discountControl: DxNumberBoxComponent;
  takeoffSummaryModel: TakeoffSummaryModel;
 
  constructor(private summaryFacade: SummaryFacade) {
   
   }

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

  applyDiscount() {
    const result = this.discountValidator.instance.validate();
    if (result.isValid) {
      const value = parseFloat(this.discountValue).toFixed(3);
    
      this.summaryFacade.updatePricedItemDiscountMultiplier(this.getItemIds(), Number(value));
      this.summaryFacade.saveSummary(); 
      this.summaryFacade.bulkUpdatePricedItemDiscountMultiplier(Number(value));
      this.showDialog = false;
    }
  }

  getItemIds() {
    return this.selectedPricedItemsList.map(x => x.id);
  }

  cancelDialog() {
    this.showDialog = false;
  }

  deselectAllSelectedItems() {
    this.summaryFacade.updateSelectedPricedItems([]);
  }

  get selectedItemsCount$(): Observable<number> {
    return this.summaryFacade.selectedPricedItemIds$.pipe(map(items => items.length));
  }

  onPopupShown = () => {
    this.discountControl.instance.focus();
    const htmlElement: HTMLInputElement = (<any>this.discountControl).element.nativeElement.querySelector('input:not([type="hidden"])');
    htmlElement.selectionStart = 0;
    htmlElement.selectionEnd = 999;
  }

  @HostListener('document:keyup', ['$event'])
  onKeyup(e: KeyboardEvent) {
    if(!this.showDialog) { return; }

    switch(e.key) {
      case Key.Escape: 
        this.cancelDialog();
        return;
      case Key.Enter:
        this.applyDiscount();
        return;
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
