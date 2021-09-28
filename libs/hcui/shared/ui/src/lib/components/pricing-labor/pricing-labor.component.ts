import { DxDataGridComponent } from 'devextreme-angular';
import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, ViewChild } from '@angular/core';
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
  @Input() priceLaborQuantity: PriceLaborQuantity = this.initDefaultPriceLabor();
  @Input() showPriceLaborUnitColumn = true;
  @Input() isTotalsCalculationsEnabled = true;

  @Output() priceLaborQuantityEvent = new EventEmitter<PriceLaborQuantity>();

  @ViewChild('takeoffPricingGrid') pricingGrid: DxDataGridComponent;
  @ViewChild('takeoffLaborGrid') laborGrid: DxDataGridComponent;

  priceDataSource: PriceDataSource[];
  laborDataSource: LaborDataSource[];

  constructor() { 
  }

  ngOnInit() {
    this.updateDatasources();
  }

  ngOnChanges(changes) {
    if (changes.priceLaborQuantity && !changes.priceLaborQuantity.currentValue) {
      this.priceLaborQuantity = this.initDefaultPriceLabor();
    }
    this.updateDatasources();
  }

  onPriceChanged(dataSource: any, newData: number): void {
    dataSource.setValue(newData);
    if (isNaN(newData) || newData <= 0) {
      return;
    }

    this.priceLaborQuantity.price.price = newData;
    this.priceDataSource[0].price = newData;
    this.pricingGrid.instance.closeEditCell();
  }

  onLaborChanged(dataSource: any, newData: number): void {
    dataSource.setValue(newData);
    if (isNaN(newData) || newData <= 0) {
      return;
    }
    this.priceLaborQuantity.labor.labor = newData;
    this.laborDataSource[0].labor = newData;
    this.laborGrid.instance.closeEditCell();
  }

  onPricePerLaborUnitChanged(dataSource: any, newData: any, changeToId: string): void {
    dataSource.setValue(newData);
    if (isNaN(newData) || newData <= 0) {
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

  calculateTotalPrice = (rowData: PriceDataSource): number => {
    if (!this.isTotalsCalculationsEnabled) {
      return this.priceLaborQuantity.price.totalPrice;
    }

    const calculatedTotalPrice = this.calculateTotal(
      rowData.price, this.priceLaborQuantity.quantity, rowData.priceLaborUnit, 2);

    this.priceLaborQuantity.price = { price: rowData.price, totalPrice: calculatedTotalPrice };
    this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);

    return calculatedTotalPrice;
  };

  calculateTotalLabor = (rowData: LaborDataSource): number => {
    if (!this.isTotalsCalculationsEnabled) {
      return this.priceLaborQuantity.labor.totalLabor;
    }

    const calculatedTotalLabor = this.calculateTotal(
      rowData.labor, this.priceLaborQuantity.quantity, rowData.priceLaborUnit, 3);

    this.priceLaborQuantity.labor = { labor: rowData.labor, totalLabor: calculatedTotalLabor };
    this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);

    return calculatedTotalLabor;
  };

  private calculateTotal(unit: number, quantity: number, priceLaborUnit: number, decimals: number): number {
    const validInputValues = unit && priceLaborUnit && quantity;
    return validInputValues ? this.roundToDecimals((unit * quantity) / priceLaborUnit, decimals) : 0;
  }

  private roundToDecimals(value: number, decimals: number): number {
    const p = Math.pow(10, decimals);
    return Math.round(value * p) / p;
  }

  private updateDatasources() {
    const priceValue = this.priceLaborQuantity.price.price || 0;
    this.priceDataSource = [{ price: priceValue, priceLaborUnit: this.priceLaborQuantity.priceLaborUnit || 0 }];
    const laborValue = this.priceLaborQuantity.labor.labor || 0;
    this.laborDataSource = [{ labor: laborValue, priceLaborUnit: this.priceLaborQuantity.priceLaborUnit || 0 }];

    if (!this.editable) {
      this.priceDataSource[0].priceLaborUnitDisplayValue = this.priceLaborQuantity.priceLaborUnitDisplayValue;
      this.laborDataSource[0].priceLaborUnitDisplayValue = this.priceLaborQuantity.priceLaborUnitDisplayValue;
    }
  }

  private initDefaultPriceLabor() {
    return {
      price: {
        price: 0,
        totalPrice: 0,
      },
      labor: {
        labor: 0,
        totalLabor: 0,
      },
      quantity: 0,
      priceLaborUnit: 0,
      priceLaborUnitDisplayValue: '',
    };
  }
}
