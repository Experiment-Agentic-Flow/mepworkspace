import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ElementRef } from '@angular/core';
import { PriceLaborQuantity } from './../../models/price-labor-quantity';

@Component({
  selector: 'mep-price-and-labor',
  templateUrl: './price-and-labor.component.html',
  styleUrls: ['./price-and-labor.component.scss'],
})
export class PriceAndLaborComponent implements OnInit {
  @ViewChild('priceCell') priceCell: ElementRef;
  @Input() set priceLaborQuantity(value: PriceLaborQuantity) {
    this.priceLabor = { ...value };
  }

  @Input() isPriceLaborUnitColumnVisible = true;
  @Input() currencySymbol: string;
  @Input() isTotalsCalculationsEnabled = true;
  @Input() isEditable = false;
  @Output() priceLaborQuantityEvent = new EventEmitter<PriceLaborQuantity>();

  priceLabor: PriceLaborQuantity;
  isPriceValid = true;
  isLaborValid = true;
  isPriceLaborUnitValid = true;

  constructor() {}

  ngOnInit() {
    this.updatePriceLaborQuantity();
  }

  onPriceChanged(event) {
    if (event.target.value < 0 || event.target.value > 99999) {
      this.isPriceValid = false;
      this.priceCell.nativeElement.focus();
    } else {
      this.isPriceValid = true;
      this.emitTotalPriceLaborEvent(
        event.target.value,
        this.priceLabor.labor.labor,
        this.priceLabor.quantity,
        this.priceLabor.priceLaborUnit
      );
    }
  }

  onLaborChanged(event) {
    if (event.target.value < 0) {
      this.isLaborValid = false;
    } else {
      this.isLaborValid = true;
      this.emitTotalPriceLaborEvent(
        this.priceLabor.price.price,
        event.target.value,
        this.priceLabor.quantity,
        this.priceLabor.priceLaborUnit
      );
    }
  }

  onPriceLaborUnitChanged(event) {
    this.emitTotalPriceLaborEvent(
      this.priceLabor.price.price,
      this.priceLabor.labor.labor,
      this.priceLabor.quantity,
      event.target.value
    );
  }

  private emitTotalPriceLaborEvent(price: number, labor: number, quantity: number, priceLaborUnit: number) {
    this.priceLabor.price.price = price;
    this.priceLabor.labor.labor = labor;
    this.priceLabor.quantity = quantity;
    this.priceLabor.priceLaborUnit = priceLaborUnit;
    this.priceLaborQuantityEvent.emit(this.priceLabor);
  }

  private updatePriceLaborQuantity() {
    this.priceLabor.price.price = this.priceLabor.price.price || 0;
    this.priceLabor.price.totalPrice = this.priceLabor.price.totalPrice || 0;
    this.priceLabor.labor.labor = this.priceLabor.labor.labor || 0;
    this.priceLabor.labor.totalLabor = this.priceLabor.labor.totalLabor || 0;
    this.priceLabor.priceLaborUnit = this.priceLabor.priceLaborUnit || 0;
  }

  onEndPriceEditing() {
    if (!this.isPriceValid) {
      this.priceCell.nativeElement.focus();
    }
  }
}
