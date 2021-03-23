import { Component, Input, OnChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { ContentViewType } from '../../models/content-view-type';

@Component({
  selector: 'mep-takeoff-add-item',
  templateUrl: './takeoff-add-item.component.html',
  styleUrls: ['./takeoff-add-item.component.scss'],
})
export class TakeoffAddItemComponent implements OnChanges {
  @ViewChild('itemQuantity', { static: false }) itemQuantity;

  @Input() estimateLineItem: EstimateLineItem;
  @Input() viewType: ContentViewType;
  @Input() currencySymbol: string;
  @Input() forceQuantityReadonly: boolean;
  @Input() isSliderOpened: boolean;
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  @Input() showBusy;

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() estimateLineItemQuantityCleared = new EventEmitter();
  @Output() estimateLineItemQuantityChanged = new EventEmitter<number>();
  @Output() measureTypeChanged = new EventEmitter();

  priceLaborQuantity: PriceLaborQuantity = {
    price: { price: 0, totalPrice: 0 },
    labor: { labor: 0, totalLabor: 0 },
    quantity: 0,
    priceLaborUnit: 0,
    priceLaborUnitDisplayValue: '',
  }

  constructor() { }

  ngOnChanges() {
    if (this.estimateLineItem) {
      this.updateLaborAndPrice();
      if (!this.estimateLineItem.quantity) {
        this.itemQuantity?.clearQuantityInput(false);
      }
    }
  }

  onQuantityEdited(quantity: number) {
    this.estimateLineItemQuantityChanged.emit(quantity);
    this.priceLaborQuantity.quantity = quantity;
  }

  onQuantitySubmitted(quantity: number) {
    this.estimateLineItem.quantity = quantity;
    this.updateEstimateLineItemPriceLabor();

    this.estimateLineItemSubmitted.emit(this.estimateLineItem);
  }

  onQuantityCleared() {
    this.estimateLineItemQuantityCleared.emit();
  }

  onCancelForm() {
    this.formCanceled.emit();
  }

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit($event);
  }

  get contentViewType(): typeof ContentViewType {
    return ContentViewType;
  }

  private updateLaborAndPrice() {
    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.unitPrice,
        totalPrice: this.estimateLineItem.priceTotal,
      },
      labor: {
        labor: this.estimateLineItem.labor,
        totalLabor: this.estimateLineItem.laborTotal,
      },
      quantity: this.estimateLineItem.quantity,
      priceLaborUnit: this.estimateLineItem.priceLaborUnit,
      priceLaborUnitDisplayValue: this.estimateLineItem.priceLaborUnitDisplayValue,
    };
  }

  private updateEstimateLineItemPriceLabor() {
    this.estimateLineItem.labor = this.priceLaborQuantity.labor.labor;
    this.estimateLineItem.unitPrice = this.priceLaborQuantity.price.price;
    this.estimateLineItem.priceTotal = this.priceLaborQuantity.price.totalPrice;
    this.estimateLineItem.laborTotal = this.priceLaborQuantity.labor.totalLabor;
    this.estimateLineItem.priceLaborUnit = this.priceLaborQuantity.priceLaborUnit;
    this.estimateLineItem.priceLaborUnitDisplayValue = this.priceLaborQuantity.priceLaborUnitDisplayValue;
  }

  get catalog(): typeof Catalog {
    return Catalog;
  }
}
