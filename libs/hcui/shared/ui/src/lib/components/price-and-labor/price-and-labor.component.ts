import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PriceLaborQuantity } from './../../models/price-labor-quantity';

@Component({
  selector: 'mep-price-and-labor',
  templateUrl: './price-and-labor.component.html',
  styleUrls: ['./price-and-labor.component.scss'],
})
export class PriceAndLaborComponent implements OnInit {
  @Input() priceLaborQuantity: PriceLaborQuantity;
  @Input() isPriceLaborUnitColumnVisible = true;
  @Input() currencySymbol: string;
  @Input() isTotalsCalculationsEnabled = true;
  @Input() isEditable = false;
  @Output() priceLaborQuantityEvent = new EventEmitter<PriceLaborQuantity>();

  totalPrice: number;
  totalLabor: number;

  constructor() {}

  ngOnInit() {
    this.updatePriceLaborQuantity();
  }

  ngOnChanges() {
    this.updatePriceLaborQuantity();
    this.setTotalPrice();
    this.setTotalLabor();
  }

  setTotalPrice() {
    if (!this.isTotalsCalculationsEnabled) {
      this.totalPrice = this.priceLaborQuantity.price.totalPrice;
    } else {
      this.totalPrice = this.calculateTotal(
        this.priceLaborQuantity.price.price,
        this.priceLaborQuantity.quantity,
        this.priceLaborQuantity.priceLaborUnit,
        2
      );
    }
    this.priceLaborQuantity.price.totalPrice = this.totalPrice;
  }

  setTotalLabor() {
    if (!this.isTotalsCalculationsEnabled) {
      this.totalLabor = this.priceLaborQuantity.labor.totalLabor;
    } else {
      this.totalLabor = this.calculateTotal(
        this.priceLaborQuantity.labor.labor,
        this.priceLaborQuantity.quantity,
        this.priceLaborQuantity.priceLaborUnit,
        3
      );
    }
    this.priceLaborQuantity.labor.totalLabor = this.totalLabor;
  }
  onPriceChanged(event) {
    debugger;
    this.emitTotalPriceLaborEvent(
      event.target.value,
      this.priceLaborQuantity.labor.labor,
      this.priceLaborQuantity.quantity,
      this.priceLaborQuantity.priceLaborUnit
    );
  }

  private calculateTotal(unit: number, quantity: number, priceLaborUnit: number, decimals: number): number {
    return unit && priceLaborUnit ? this.roundToDecimals((unit * quantity) / priceLaborUnit, decimals) : 0;
  }

  private emitTotalPriceLaborEvent(price: number, labor: number, quantity: number, priceLaborUnit: number) {
    this.priceLaborQuantity.price.price = price;
    this.priceLaborQuantity.labor.labor = labor;
    this.priceLaborQuantity.quantity = quantity;
    this.priceLaborQuantity.priceLaborUnit = priceLaborUnit;
    debugger;
    this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);
  }

  // private  emitTotalLaborEvent(unit: number, quantity: number, priceLaborUnit: number){
  //   this.priceLaborQuantity.labor.labor = unit;
  //   this.priceLaborQuantity.quantity = quantity;
  //   this.priceLaborQuantity.priceLaborUnit = priceLaborUnit;
  //   debugger;
  //   this.priceLaborQuantityEvent.emit(this.priceLaborQuantity);
  // }

  private roundToDecimals(value: number, decimals: number): number {
    const p = Math.pow(10, decimals);
    return Math.round(value * p) / p;
  }

  private updatePriceLaborQuantity() {
    this.priceLaborQuantity.price.price = this.priceLaborQuantity.price.price || 0;
    this.priceLaborQuantity.labor.labor = this.priceLaborQuantity.labor.labor || 0;
    this.priceLaborQuantity.priceLaborUnit = this.priceLaborQuantity.priceLaborUnit || 0;
  }
}
