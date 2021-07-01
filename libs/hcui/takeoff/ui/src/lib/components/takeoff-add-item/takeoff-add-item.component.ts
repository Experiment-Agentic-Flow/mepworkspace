import { Component, Input, OnChanges, Output, EventEmitter, ViewChild, OnInit } from '@angular/core';
import { EstimateLineItem, TakeoffMode, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { AbstractControl, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import {
  ContentViewType,
  ItemQuantityComponent,
  PriceLaborQuantity,
  TakeoffIdentifier,
} from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-takeoff-add-item',
  templateUrl: './takeoff-add-item.component.html',
  styleUrls: ['./takeoff-add-item.component.scss'],
})
export class TakeoffAddItemComponent implements OnChanges, OnInit {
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
  @Input() isServerSideCalculationsEnabled: boolean;
  @Input() sizes: string[] = [];
  @Input() isFormSubmitted: boolean = false;
  @Input() isCustomizeAssemblyEnabled: boolean;

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() estimateLineItemQuantityCleared = new EventEmitter();
  @Output() estimateLineItemQuantityChanged = new EventEmitter<number>();
  @Output() measureTypeChanged = new EventEmitter();
  @Output() manageWbsOptionClicked = new EventEmitter();
  @Output() sizeChanged = new EventEmitter<string>();
  @Output() assemblyItemChanged = new EventEmitter<EstimateLineItem[]>();

  priceLaborQuantity: PriceLaborQuantity;
  itemForm: FormGroup;
  takeoffIdentifier = TakeoffIdentifier;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.itemForm = this.formBuilder.group({
      selectedSizeFormControl: new FormControl(null, [this.sizeRequiredValidator.bind(this)]),
    });

    if (this.featureWbs) {
      this.itemForm.addControl('workBreakdown', new FormControl(null));
    }
  }

  sizeRequiredValidator(control: AbstractControl) {
    if (this.sizes?.length > 1 && !this.itemForm?.controls['selectedSizeFormControl']?.value) {
      return { required: true };
    }
    return null;
  }

  ngOnChanges() {
    this.updateLaborAndPriceModel();
  }

  onQuantityEdited(quantity: number) {
    this.estimateLineItemQuantityChanged.emit(quantity);
  }

  onAssemblyItemChanged(assemblyItems: EstimateLineItem[]) {
    this.assemblyItemChanged.emit(assemblyItems);
  }
  
  onTakeoffItemSubmitted(quantity: number) {
    this.isFormSubmitted = true;

    if (!this.itemForm?.valid) {
      return;
    }

    this.estimateLineItem.quantity = quantity;
    this.updateEstimateLineItemPriceLabor();

    const selectedNode: WbsNode = this.itemForm.value?.workBreakdown ?? {
      id: null,
      treeId: null,
      nodeName: null,
      forestId: null,
    };

    this.estimateLineItemSubmitted.emit({ estimateItem: this.estimateLineItem, node: selectedNode });
    this.isFormSubmitted = false;
  }

  onQuantityCleared() {
    this.estimateLineItemQuantityCleared.emit();
  }

  onCancelForm() {
    this.formCanceled.emit();
    this.isFormSubmitted = false;
  }

  onManageWbsClicked() {
    this.manageWbsOptionClicked.emit();
  }

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit($event);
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
          priceLaborUnit: 1,
          priceLaborUnitDisplayValue: '1',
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

  onSizeChanged(sizeId: string) {
    this.sizeChanged.emit(sizeId);
  }

  get sizeString(): string {
    if (
      this.viewType === ContentViewType.Swiss ||
      this.estimateLineItem?.isAssembly ||
      !this.estimateLineItem?.sizeString?.trim() ||
      this.estimateLineItem.sizeString.trim().toLocaleLowerCase() === 'no size'
    ) {
      return '--';
    }

    return this.estimateLineItem.sizeString;
  }

  get catalogNumber(): string {
    if (this.estimateLineItem?.isAssembly || !this.estimateLineItem?.catalogNumber?.trim()) {
      return '--';
    }

    return this.estimateLineItem.catalogNumber;
  }
}
