import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';

import { PriceDataSource } from './../../models/price-data-source';
import { LaborDataSource } from '../../models/labor-data-source';
import { PriceLaborQuantity } from './../../models/price-labor-quantity';

@Component({
  selector: 'mep-pricing-labor',
  templateUrl: './pricing-labor.component.html',
  styleUrls: ['./pricing-labor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingLaborComponent implements OnInit {
  @Input() currencySymbol: string;
  @Input() editable = false;
  @Input() priceLaborQuantity: PriceLaborQuantity;

  @Output() priceLaborQuantityEvent = new EventEmitter<PriceLaborQuantity>();

  priceDataSource: PriceDataSource[];
  laborDataSource: LaborDataSource[];
  constructor() {}

  ngOnInit() {
    debugger;

    this.priceDataSource = new Array<PriceDataSource>();
    this.laborDataSource = new Array<LaborDataSource>();

    this.priceDataSource.push({
      price: this.priceLaborQuantity.price.price,
      priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
    });

    this.laborDataSource.push({
      labor: this.priceLaborQuantity.labor.labor,
      priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
    });
  }

  calculateTotal(price, quantity, priceLaborUnit): number {
    debugger;
    return (price * quantity) / priceLaborUnit;
  }

  onCellChanged(dataSource: any, newData: number): void {
    debugger;
    dataSource.setValue(newData);
  }

  onPricePerLaborUnitChanged(dataSource: any, newData: number, changeToId: string): void {
    debugger;
    this.onCellChanged(dataSource, newData);
    if (newData <= 0 || isNaN(newData)) {
      return;
    }
    if (changeToId === 'takeoffLaborGrid') {
      this.laborDataSource[0].priceLaborUnit = newData;
    } else {
      this.priceDataSource[0].priceLaborUnit = newData;
    }
    this.priceLaborQuantity.priceLaborUnit = newData;
    this.priceLaborQuantity.priceLaborUnitDisplayValue = String(newData);
    this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);
  }

  calculateTotalPrice = (rowData): number => {
    debugger;

    const calculatedTotalPrice = this.calculateTotal(
      rowData.price,
      this.priceLaborQuantity.quantity,
      rowData.priceLaborUnit
    );

    this.priceLaborQuantity.price = { price: rowData.price, totalPrice: calculatedTotalPrice };
    this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);

    return calculatedTotalPrice;
  };

  calculateTotalLabor = (rowData): number => {
    debugger;

    const calculatedTotalLabor = this.calculateTotal(
      rowData.labor,
      this.priceLaborQuantity.quantity,
      rowData.priceLaborUnit
    );

    this.priceLaborQuantity.labor = { labor: rowData.labor, totalLabor: calculatedTotalLabor };
    this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);

    return calculatedTotalLabor;
  };
}
