import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, SimpleChanges } from '@angular/core';

import { Price } from '../../models/price';
import { Labor } from '../../models/labor';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';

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

  @Output() priceDataEvent = new EventEmitter();
  @Output() laborDataEvent = new EventEmitter();

  priceDataSource: any[];
  laborDataSource: any[];
  constructor() {}

  ngOnInit() {
    this.updateDatasources();
  }

  ngOnChanges() {
    this.updateDatasources();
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

  onCellChanged(dataSource: any, newData: any): void {
    dataSource.setValue(newData);
  }

  onPricePerLaborUnitChanged(dataSource: any, newData: any, changeToId: string): void {
    this.onCellChanged(dataSource, newData);
    if (newData <= 0 || isNaN(newData)) {
      return;
    }
    if (changeToId === 'takeoffLaborGrid') {
      this.laborDataSource[0].priceLaborUnitDisplayValue = newData;
    } else {
      this.priceDataSource[0].priceLaborUnitDisplayValue = newData;
    }
  }

  calculateTotalPrice = (rowData): number => {
    const priceObject = rowData;
    priceObject.totalPrice = this.calculateTotal(
      rowData.price,
      this.priceLaborQuantity.quantity,
      rowData.priceLaborUnitDisplayValue
    );
    this.priceDataEvent.emit({ priceObject });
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
    return laborObject.totalLabor;
  };

  private updateDatasources() {
    this.priceDataSource = [this.priceLaborQuantity.price];
    this.laborDataSource = [this.priceLaborQuantity.labor];
    this.priceDataSource[0].priceLaborUnit = this.laborDataSource[0].priceLaborUnit = this.priceLaborQuantity.priceLaborUnit;
    this.processDataSource(this.priceDataSource);
    this.processDataSource(this.laborDataSource);
  }
}
