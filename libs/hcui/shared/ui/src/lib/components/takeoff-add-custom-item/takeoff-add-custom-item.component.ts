import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Catalog, DiscriminatorIndustry, EstimateLineItem, WbsNode, TakeoffMode } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { TakeoffIdentifier } from '../../models/takeoff-identifier';
import { sizeValidator } from '../../validators/size-validator';
import { ItemQuantityComponent } from '../item-quantity/item-quantity.component';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss'],
})
export class TakeoffAddCustomItemComponent implements OnInit, OnDestroy {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;
  @ViewChild('itemQuantity') itemQuantity: ItemQuantityComponent;
  @Output() customItemQuantityCleared = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() formUpdated = new EventEmitter<any>();
  @Output() formSubmitEvent = new EventEmitter();
  @Output() itemDescriptionChanged = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();
  @Output() manageWbsOptionClicked = new EventEmitter();

  @Input() isFormSubmitted$: Observable<boolean>;
  @Input() isSpinnerVisible$: Observable<boolean>;
  @Input() isSwissRegion$: Observable<boolean>;
  @Input() isEUContent$: Observable<boolean>;
  @Input() estimateIndustry$: Observable<DiscriminatorIndustry>;
  @Input() currencySymbol$: Observable<string>;
  @Input() featureWbs: boolean;
  @Input() forceQuantityReadonly = false;
  @Input() wbsNodes$: Observable<WbsNode[]>;
  @Input() selectedEstimateId: string;
  @Input() panelWidth: string;
  @Input() isSliderOpen: boolean = true;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() selectedWbsNode: WbsNode;
  @Input() isBaseManageWbsEnabled$: Observable<boolean>;
  @Input() takeoffMode: TakeoffMode;

  @Input() forGraphicalTakeoff: boolean = false;
  @Input() set quantity(value: number) {
    this._quantity = value;
    if (this.priceLaborQuantity) {
      this.priceLaborQuantity.quantity = this._quantity || 0;
    }
  }
  @Input()  set priceLabor(value: PriceLaborQuantity) {
    this.priceLaborQuantity =  {...value};
  }

  @Output() priceLaborEvent = new EventEmitter<PriceLaborQuantity>();

  _quantity;
  itemForm: FormGroup;
  isFormSubmitted: boolean;
  priceLaborQuantity: PriceLaborQuantity;
  takeoffIdentifier = TakeoffIdentifier;
  alive = true;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.initPriceLaborQuantity();
    this.itemForm = this.createFormObject();

    if (this.featureWbs) {
      this.itemForm.addControl('workBreakdown', new FormControl(''));
    }

    this.isFormSubmitted$.pipe(takeWhile(() => this.alive)).subscribe((value) => {
      this.isFormSubmitted = value;
      if (this.isFormSubmitted) {
        this.clearForm();
      }
    });
  }

  initPriceLaborQuantity() {
    this.priceLaborQuantity = {
      price: {
        price: 0,
      },
      labor: {
        labor: 0,
      },
      quantity: this.forGraphicalTakeoff ? this.priceLaborQuantity?.quantity : 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
  }

  public createFormObject(): FormGroup {
    return this.formBuilder.group(
      {
        description: ['', [Validators.required, Validators.maxLength(100)]],
        catalogNumber: '',
        sizeOne: '',
        sizeTwo: { value: '', disabled: true },
        sizeThree: { value: '', disabled: true },
        itemType: '',
        manufacturer: '',
        material: '',
        measureType:'count',
      },
      { validators: sizeValidator }
    );
  }

  onMeasureTypeChanged(measureType: string) {
    this.itemForm.get('measureType').setValue(measureType)
    this.formUpdated.emit(this.mapToEstimateItem());
    this.measureTypeChanged.emit(measureType);
  }

  handleCustomItemDescriptionChanged($event) {
    this.itemDescriptionChanged.emit($event);
    this.formUpdated.emit(this.mapToEstimateItem());
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemForm.valid) {
      const estimateItem = this.mapToEstimateItem();
      this.initPriceLaborQuantity();
      const selectedNode: WbsNode = this.itemForm.value.workBreakdown
        ? this.itemForm.value.workBreakdown
        : { id: null, treeId: null, nodeName: null, forestId: null };

      if (this.featureWbs) {
        this.selectedWbsNode = selectedNode;
      }
      this.formSubmitEvent.emit({ estimateItem, node: selectedNode });

    }
  }

  //Needed to separate logic to emit the estimate line item when the form changes.
  mapToEstimateItem(): EstimateLineItem {
    const {
      sizeOne,
      sizeTwo,
      sizeThree,
      catalogNumber,
      description,
      itemType,
      manufacturer,
      material,
      measureType } = this.itemForm.value;

    const sizesDisplayValue = this.formatSizes(sizeOne, sizeTwo, sizeThree);

    const {
      labor: { labor, totalLabor: laborTotal },
      price: { price, totalPrice: priceTotal },
      priceLaborUnit,
      quantity,
      priceLaborUnitDisplayValue } = this.priceLaborQuantity;

    const discountMultiplier = 1.0;

    return {
      catalog: Catalog.Custom,
      catalogNumber,
      itemDescription: description,
      discountMultiplier: discountMultiplier,
      estimateId: this.selectedEstimateId,
      id: null,
      itemId: null,
      itemType,
      labor,
      laborTotal,
      manufacturer,
      material,
      measureType,
      netPrice: price * discountMultiplier,
      priceLaborUnit: priceLaborUnit,
      priceLaborUnitDisplayValue: priceLaborUnitDisplayValue,
      priceTotal,
      sizeString: sizesDisplayValue,
      sizes: [sizeOne, sizeTwo, sizeThree],
      unitPrice: price,
      quantity: quantity,
      wbsMetadata: {},
      isAssembly: false
    };
  }

  onCancelForm() {
    this.formCanceled.emit();
  }

  onQuantityCleared() {
    this.formUpdated.emit(this.mapToEstimateItem());
    this.customItemQuantityCleared.emit();
  }

  formatSizes(sizeOne, sizeTwo, sizeThree) {
    let sizesFormat = null;
    if (sizeOne) {
      sizesFormat = sizeOne;
    }
    if (sizeTwo) {
      sizesFormat = sizesFormat + 'x' + sizeTwo;
    }
    if (sizeThree) {
      sizesFormat = sizesFormat + 'x' + sizeThree;
    }
    return sizesFormat;
  }

  clearForm() {
    if (this.featureWbs) {
      this.itemForm.reset({
        workBreakdown: this.selectedWbsNode,
      });
    } else {
      this.itemForm.reset();
    }
    this.initPriceLaborQuantity();
    this.isFormSubmitted = false;
    setTimeout(() => {
      this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
      this.itemDetails.setSizeFieldsDisabled();
    });
  }

  onOpen() {
    this.clearForm();
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onQuantityEdited(quantity: number) {
    const { price, labor, priceLaborUnit, priceLaborUnitDisplayValue } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit, priceLaborUnitDisplayValue };
    this.formUpdated.emit(this.mapToEstimateItem());
    this.priceLaborEvent.emit( this.priceLaborQuantity);
  }

  public onFormChange(){
    this.formUpdated.emit(this.mapToEstimateItem());
  }

  onManageWbsClicked() {
    this.manageWbsOptionClicked.emit();
  }

  calculatePriceLabor(event: PriceLaborQuantity){
    this.priceLaborEvent.emit(event);
  }
}
