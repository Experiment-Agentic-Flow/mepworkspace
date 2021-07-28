import {
  Component,
  Input,
  OnChanges,
  Output,
  EventEmitter,
  OnInit,
  ViewChildren,
  QueryList,
  AfterViewInit,
} from '@angular/core';
import { EstimateLineItem, TakeoffMode, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BehaviorSubject, Observable } from 'rxjs';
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
export class TakeoffAddItemComponent implements OnInit, AfterViewInit, OnChanges {
  itemQuantity: ItemQuantityComponent;
  @ViewChildren(ItemQuantityComponent) itemQuantityComponents: QueryList<ItemQuantityComponent>;

  @Input() estimateLineItem: EstimateLineItem;
  @Input() viewType: ContentViewType;
  @Input() currencySymbol: string;
  @Input() forceQuantityReadonly: boolean;

  _isSliderOpened: boolean;
  @Input() set isSliderOpened(value: boolean){
    this._isSliderOpened = value;

    if(this._isSliderOpened){
      this.itemQuantity?.setFocus();
    }

  }

  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() featureWbs: boolean;
  @Input() wbsNodes: WbsNode[];
  @Input() takeoffMode: TakeoffMode;

  @Input() public panelHeight: string = null;
  @Input() public panelTopPosition: string = null;
  @Input() showBusy;
  @Input() selectedWbsNode: WbsNode;
  @Input() isBaseManageWbsEnabled$: Observable<boolean>;
  @Input() userId: string = undefined;
  @Input() isServerSideCalculationsEnabled: boolean;
  @Input() sizes: string[] = [];
  @Input() isFormSubmitted = false;
  @Input() isCustomizeAssemblyEnabled: boolean;

  @Output() estimateLineItemSubmitted = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() estimateLineItemDescriptionChanged = new EventEmitter<string>();
  @Output() estimateLineItemQuantityCleared = new EventEmitter();
  @Output() estimateLineItemQuantityChanged = new EventEmitter<number>();
  @Output() measureTypeChanged = new EventEmitter();
  @Output() manageWbsOptionClicked = new EventEmitter();
  @Output() sizeChanged = new EventEmitter<string>();
  @Output() assemblyItemChanged = new EventEmitter<EstimateLineItem>();
  @Output() addAssemblyItemClicked = new EventEmitter<void>();
  @Output() deleteAssemblyItemClicked = new EventEmitter<EstimateLineItem>();

  shouldDeselectRow = new BehaviorSubject(false);

  public get assemblyDescriptionControl() {
    return this.itemForm?.get('assemblyDescriptionFormControl') || undefined;
  }

  public get quantityControl() {
    return this.itemQuantity?.quantityForm?.get('quantity') || undefined;
  }

  public get submitDisabled() {
    return (!this.itemForm || this.itemForm.invalid) ||
      (!this.quantityControl ||
        (!this.quantityControl.value && this.quantityControl.value !== 0) ||
        this.quantityControl.invalid || this.quantityControl.errors);
  }

  priceLaborQuantity: PriceLaborQuantity;
  itemForm: FormGroup;
  takeoffIdentifier = TakeoffIdentifier;
  quantity: number;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.itemForm = this.formBuilder.group({
      selectedSizeFormControl: new FormControl(null, [this.sizeRequiredValidator.bind(this)]),
    });

    if (this.isCustomizeAssemblyEnabled) {
      this.itemForm.addControl('assemblyDescriptionFormControl', new FormControl(null, [Validators.required, Validators.maxLength(100)]));
    }

    if (this.featureWbs) {
      this.itemForm.addControl('workBreakdown', new FormControl(null));
    }
  }

  ngAfterViewInit() {
    this.itemQuantity = this.itemQuantityComponents.first;
  }

  sizeRequiredValidator(control: AbstractControl) {
    if (this.sizes?.length > 1 && !control.value) {
      return { required: true };
    }
    return null;
  }

  ngOnChanges(changes) {
    this.assemblyDescriptionControl?.setValue(this.estimateLineItem?.itemDescription);
    this.updateLaborAndPriceModel();

    // The below is reset the quantity form whenever this component closes or opens. the quantity should be part of this component form
    // allowing all child forms to be reset but the current implementation requires re-work. Raised as part of https://jira.trimble.tools/browse/HON-10950.
    if(changes.isSliderOpened && !changes.isSliderOpened.firstChange) {
      this.quantityControl.reset();
    }
  }

  endEditAssemblyDescription() {
    const trimmedDescription = this.assemblyDescriptionControl.value.trim();
    this.assemblyDescriptionControl.setValue(trimmedDescription);
    this.estimateLineItemDescriptionChanged.emit(trimmedDescription);
  }

  onQuantityEdited(quantity: number) {
    this.estimateLineItemQuantityChanged.emit(quantity);
  }

  onAssemblyItemChanged(assemblyItem: EstimateLineItem) {
    this.assemblyItemChanged.emit(assemblyItem);
  }

  onFormSubmit() {
    this.shouldDeselectRow.next(true);
    this.isFormSubmitted = true;

    if (!this.itemForm?.valid || !this.itemQuantity.quantityForm.valid) {
      return;
    }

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
    this.shouldDeselectRow.next(true);
    this.itemQuantity.resetForm();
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

  onAddAssemblyItemClicked() {
    this.addAssemblyItemClicked.emit();
  }

  onDeleteAssemblyItemClicked(assemblyItem: EstimateLineItem) {
    this.deleteAssemblyItemClicked.emit(assemblyItem);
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
