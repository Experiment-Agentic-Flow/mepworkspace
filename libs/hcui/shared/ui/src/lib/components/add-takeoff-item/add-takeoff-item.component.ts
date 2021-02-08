import {  EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Component, OnInit, OnDestroy, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { ContentViewType } from '../../models/content-view-type';

@Component({
  selector: 'mep-add-takeoff-item',
  templateUrl: './add-takeoff-item.component.html',
  styleUrls: ['./add-takeoff-item.component.scss'],
})
export class AddTakeoffItemComponent implements OnInit, OnChanges, OnDestroy {
  alive = true;
  priceLaborQuantity: PriceLaborQuantity;

  @Input() estimateLineItem: EstimateLineItem;
  @Input() region: ContentViewType;
  @Input() currencySymbol: string;
  @Input() isOpen: boolean;

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();

  constructor() {}

  ngOnInit() {}

  ngOnChanges() {
    if (this.estimateLineItem) {
      this.updateLaborAndPrice();
    }
  }

  onQuantityEdited(quantity: number) {
    const { price, labor, priceLaborUnit, priceLaborUnitDisplayValue } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit, priceLaborUnitDisplayValue };
  }

  onQuantitySubmitted(quantity: number) {
    this.estimateLineItem.quantity = quantity;
    this.estimateLineItemSubmitted.emit(this.estimateLineItem);
  }

  onCancelForm() {
    this.formCanceled.emit();
  }

  ngOnDestroy(): void {
    this.alive = false;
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

  get contentViewType(): typeof ContentViewType {
    return ContentViewType;
  }
}
