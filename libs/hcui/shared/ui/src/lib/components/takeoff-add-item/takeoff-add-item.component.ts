import { AssemblyLineItem, Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Component, OnInit, OnDestroy, Input, OnChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { ContentViewType } from '../../models/content-view-type';

@Component({
  selector: 'mep-takeoff-add-item',
  templateUrl: './takeoff-add-item.component.html',
  styleUrls: ['./takeoff-add-item.component.scss'],
})
export class TakeoffAddItemComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('itemQuantity', { static: false }) itemQuantity;

  _estimateLineItem: EstimateLineItem;
  @Input() set estimateLineItem(estimateLineitem: EstimateLineItem) {
    this._estimateLineItem = estimateLineitem;
    this.assemblyItems = estimateLineitem?.children as AssemblyLineItem[];
  }
  get estimateLineItem() {
    return this._estimateLineItem;
  }
  @Input() viewType: ContentViewType;
  @Input() currencySymbol: string;
  @Input() forceQuantityReadonly: boolean;
  @Input() isSliderOpened: boolean;
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() estimateLineItemQuantityCleared = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

  alive = true;
  priceLaborQuantity: PriceLaborQuantity;
  assemblyItems: AssemblyLineItem[];

  constructor() { }

  ngOnInit() {   }

  ngOnChanges() {
    if (this.estimateLineItem) {
      this.updateLaborAndPrice();
      //when quantity on model is null, reset the displayed value of quantity input
      if (!this.estimateLineItem.quantity) {
        this.itemQuantity?.clearQuantityInput(false);
      }
    }
  }

  onQuantityEdited(quantity: number) {
    const { price, labor, priceLaborUnit, priceLaborUnitDisplayValue } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit, priceLaborUnitDisplayValue };
    this.assemblyItems?.forEach(ai => {
      if (quantity !== undefined) {
        ai.total = ai.quantity * quantity;
      }
      else {
        ai.total = 0;
      }
    });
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

  ngOnDestroy(): void {
    this.alive = false;
  }

  get contentViewType(): typeof ContentViewType {
    return ContentViewType;
  }

  private updateLaborAndPrice() {
    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.unitPrice,
      },
      labor: {
        labor: this.estimateLineItem.labor,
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
