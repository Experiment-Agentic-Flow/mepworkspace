import { Catalog, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Component, OnInit, OnDestroy, Input, OnChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { ContentViewType } from '../../models/content-view-type';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'mep-takeoff-add-item',
  templateUrl: './takeoff-add-item.component.html',
  styleUrls: ['./takeoff-add-item.component.scss'],
})
export class TakeoffAddItemComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild('itemQuantity', { static: false }) itemQuantity;
  @ViewChild('workBreakdownSelection', { static: false }) workBreakdownSelection;

  _estimateLineItem: EstimateLineItem;
  @Input() set estimateLineItem(estimateLineitem: EstimateLineItem) {
    this._estimateLineItem = estimateLineitem;
  }
  get estimateLineItem() {
    return this._estimateLineItem;
  }
  @Input() viewType: ContentViewType;
  @Input() currencySymbol: string;
  @Input() forceQuantityReadonly: boolean;
  @Input() isSliderOpened: boolean;
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() featureWbs: boolean;
  @Input() wbsNodes: WbsNode[];

  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  @Input() showBusy;

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() estimateLineItemQuantityCleared = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

  alive = true;
  priceLaborQuantity: PriceLaborQuantity;
  itemForm: FormGroup;
  lastUsedNode: WbsNode;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.itemForm = this.formBuilder.group({});

    if (this.featureWbs) {
      this.itemForm.addControl('workBreakdown', new FormControl(null));
    }
  }

  ngOnChanges() {
    if (this.estimateLineItem) {
      this.updateLaborAndPrice();
      if (!this.estimateLineItem.quantity) {
        this.itemQuantity?.clearQuantityInput(false);
      }
      setTimeout(()=>{
        this.workBreakdownSelection.lastUsedNode = this.lastUsedNode;
      });
    }
  }

  onQuantityEdited(quantity: number) {

    const { price, labor, priceLaborUnit, priceLaborUnitDisplayValue } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit, priceLaborUnitDisplayValue };
  }

  onTakeoffItemSubmitted(quantity: number) {
    this.estimateLineItem.quantity = quantity;
    this.updateEstimateLineItemPriceLabor();

    const selectedNode: WbsNode = this.itemForm.value?.workBreakdown ?? {
      id: null,
      treeId: null,
      nodeName: null,
      forestId: null
    };

    this.estimateLineItemSubmitted.emit({estimateItem: this.estimateLineItem, node: selectedNode});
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
