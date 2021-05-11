import { Component, Input, OnChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { EstimateLineItem, TakeoffMode, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { ContentViewType } from '../../models/content-view-type';
import { TakeoffIdentifier } from '../../models/takeoff-identifier';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { ItemQuantityComponent } from '../item-quantity/item-quantity.component';

@Component({
  selector: 'mep-takeoff-add-item',
  templateUrl: './takeoff-add-item.component.html',
  styleUrls: ['./takeoff-add-item.component.scss'],
})
export class TakeoffAddItemComponent implements OnChanges {
  @ViewChild('itemQuantity', { static: false }) itemQuantity: ItemQuantityComponent;

  @Input() estimateLineItem: EstimateLineItem;
  @Input() viewType: ContentViewType;
  @Input() currencySymbol: string;
  @Input() forceQuantityReadonly: boolean;
  @Input() isSliderOpened: boolean;
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() featureWbs: boolean;
  @Input() wbsNodes: WbsNode[];
  @Input() takeoffMode: TakeoffMode;

  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  @Input() showBusy;
  @Input() selectedWbsNode: WbsNode;
  @Input() isBaseManageWbsEnabled$: Observable<boolean>;
  @Input() userId: string = undefined;
  @Input()  set priceLabor(value: PriceLaborQuantity) {
    this.priceLaborQuantity =  {...value};
  }

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() estimateLineItemQuantityCleared = new EventEmitter();
  @Output() estimateLineItemQuantityChanged = new EventEmitter<number>();
  @Output() measureTypeChanged = new EventEmitter();
  @Output() manageWbsOptionClicked = new EventEmitter();
  @Output() priceLaborEvent = new EventEmitter<PriceLaborQuantity>();

  priceLaborQuantity: PriceLaborQuantity;
  itemForm: FormGroup;
  takeoffIdentifier = TakeoffIdentifier;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.itemForm = this.formBuilder.group({});

    if (this.featureWbs) {
      this.itemForm.addControl('workBreakdown', new FormControl(null));
    }
  }

  ngOnChanges() {
    this.updateLaborAndPriceModel();
  }

  onQuantityEdited(quantity: number) {
    const { price, labor, priceLaborUnit, priceLaborUnitDisplayValue } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit, priceLaborUnitDisplayValue };

    this.estimateLineItemQuantityChanged.emit(quantity);
    this.priceLaborEvent.emit( this.priceLaborQuantity);
  }

  onTakeoffItemSubmitted(quantity: number) {
    this.estimateLineItem.quantity = quantity;
    this.updateEstimateLineItemPriceLabor();

    const selectedNode: WbsNode = this.itemForm.value?.workBreakdown ?? {
      id: null,
      treeId: null,
      nodeName: null,
      forestId: null,
    };

    this.estimateLineItemSubmitted.emit({ estimateItem: this.estimateLineItem, node: selectedNode });
  }

  onQuantityCleared() {
    this.estimateLineItemQuantityCleared.emit();
  }

  onCancelForm() {
    this.formCanceled.emit();
  }

  onManageWbsClicked() {
    this.manageWbsOptionClicked.emit();
  }

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit($event);
  }

  get contentViewType(): typeof ContentViewType {
    return ContentViewType;
  }

  calculatePriceLabor(event: PriceLaborQuantity){
    this.priceLaborEvent.emit(event);
    }

  private updateLaborAndPriceModel() {
    this.priceLaborQuantity = this.estimateLineItem
      ? {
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
        }
      : {
          price: { price: 0, totalPrice: 0 },
          labor: { labor: 0, totalLabor: 0 },
          quantity: 0,
          priceLaborUnit: 0,
          priceLaborUnitDisplayValue: '',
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
}
