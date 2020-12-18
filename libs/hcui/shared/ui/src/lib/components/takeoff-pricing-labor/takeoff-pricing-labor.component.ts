import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';

import { Price } from '../../models/price';
import { Labor } from './../../models/labor';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';

@Component({
  selector: 'mep-takeoff-pricing-labor',
  templateUrl: './takeoff-pricing-labor.component.html',
  styleUrls: ['./takeoff-pricing-labor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TakeoffPricingLaborComponent implements OnInit {
  @Input() currencySymbol: string;
  @Input() editable = false;
  @Input() priceLaborQuantity: PriceLaborQuantity;

  @Output() priceDataEvent = new EventEmitter();
  @Output() laborDataEvent = new EventEmitter();

  priceDataSource: Price[];
  laborDataSource: Labor[];
  constructor() {}

  ngOnInit() {
    this.priceDataSource = [this.priceLaborQuantity.price];
    this.laborDataSource = [this.priceLaborQuantity.labor];
    this.processDataSource(this.priceDataSource);
    this.processDataSource(this.laborDataSource);
  }

  processDataSource(dataSource) {
    if (isNaN(dataSource[0].priceLaborUnit)) {
      dataSource[0].priceLaborUnitDisplayValue = 1;
    } else {
      dataSource[0].priceLaborUnitDisplayValue = parseFloat(dataSource[0].priceLaborUnit);
    }
  }

  calculateTotal(price, quantity, priceLaborUnit): number {
    return (price * quantity) / priceLaborUnit;
  }

  onPriceChanged(dataSource: any, newData: any): void {
    dataSource.data.price = newData;
  }

  onLaborChanged(dataSource: any, newData: any): void {
    dataSource.data.labor = newData;
  }

  onPriceLaborUnitChanged(dataSource: any, newData: any): void {
    dataSource.data.priceLaborUnitDisplayValue = newData;
  }

  calculateTotalPrice = (rowData): number => {
    const priceObject = rowData;
    priceObject.totalPrice = this.calculateTotal(
      rowData.price,
      this.priceLaborQuantity.quantity,
      rowData.priceLaborUnitDisplayValue
    );
    this.priceDataEvent.emit({ priceObject });
    debugger;
    return priceObject.totalPrice;
  };

  calculateTotalLabor = (rowData): number => {
    const laborObject = rowData;
    laborObject.totalLabor = this.calculateTotal(
      rowData.labor,
      this.priceLaborQuantity.quantity,
      rowData.priceLaborUnitDisplayValue
    );
    this.laborDataEvent.emit({ laborObject });
    debugger;
    return laborObject.totalLabor;
  };
}
