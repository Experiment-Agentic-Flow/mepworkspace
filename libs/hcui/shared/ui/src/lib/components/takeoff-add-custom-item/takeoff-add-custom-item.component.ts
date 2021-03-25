import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Catalog, DiscriminatorIndustry, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { BehaviorSubject, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { sizeValidator } from '../../validators/size-validator';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss'],
})
export class TakeoffAddCustomItemComponent implements OnInit, OnDestroy {
  clearFormSubject$ = new BehaviorSubject(false);

  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;

  @Output() customItemQuantityCleared = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() formUpdated = new EventEmitter<any>();
  @Output() formSubmitEvent = new EventEmitter();
  @Output() itemDescriptionChanged = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter();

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
  @Input() forGraphicalTakeoff: boolean = false;
  @Input() set quantity(value: number) {
    this._quantity = value;
    if (this.priceLaborQuantity) {
      this.priceLaborQuantity.quantity = this._quantity || 0;
    }
  }
  _quantity;
  itemForm: FormGroup;
  isFormSubmitted: boolean;
  priceLaborQuantity: PriceLaborQuantity;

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
        measureType:''
      },
      { validators: sizeValidator }
    );
  }

  onMeasureTypeChanged(measureType: string) {
    this.itemForm.get('measureType').setValue(measureType)
    this.formUpdated.emit(this.mapToEstimateItem(this.itemForm));
    this.measureTypeChanged.emit(measureType);
  }

  handleCustomItemDescriptionChanged($event) {
    this.itemDescriptionChanged.emit($event);
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemForm.valid) {
      const estimateItem = this.mapToEstimateItem(this.itemForm);
      const selectedNode: WbsNode = this.itemForm.value.workBreakdown
        ? this.itemForm.value.workBreakdown
        : { id: null, treeId: null, nodeName: null, forestId: null };

      this.formSubmitEvent.emit({ estimateItem, node: selectedNode });
    }
  }

  //Needed to separate logic to emit the estimate line item when the form changes.
  mapToEstimateItem(itemForm: FormGroup): EstimateLineItem {
    const { sizeOne, sizeTwo, sizeThree } = this.itemForm.value;
    const sizesDisplayValue = this.formatSizes(sizeOne, sizeTwo, sizeThree);

    const discountMultiplier = 1.0;
    return {
      catalog: Catalog.Custom,
      catalogNumber: itemForm.value.catalogNumber,
      itemDescription: itemForm.value.description,
      discountMultiplier: discountMultiplier,
      estimateId: this.selectedEstimateId,
      id: null,
      itemId: null,
      itemType: itemForm.value.itemType,
      labor: this.priceLaborQuantity.labor.labor,
      laborTotal: this.priceLaborQuantity.labor.totalLabor,
      manufacturer: itemForm.value.manufacturer,
      material: itemForm.value.material,
      measureType: itemForm.value.measureType,
      netPrice: this.priceLaborQuantity.price.price * discountMultiplier,
      priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
      priceLaborUnitDisplayValue: this.priceLaborQuantity.priceLaborUnitDisplayValue,
      priceTotal: this.priceLaborQuantity.price.totalPrice,
      sizeString: sizesDisplayValue,
      sizes: [itemForm.value.sizeOne, itemForm.value.sizeTwo, itemForm.value.sizeThree],
      unitPrice: this.priceLaborQuantity.price.price,
      quantity: this.priceLaborQuantity.quantity,
      wbsMetadata: {},
      isAssembly: false
    };
  }

  onCancelForm() {
    this.formCanceled.emit();
  }

  onQuantityCleared() {
    this.formUpdated.emit(this.mapToEstimateItem(this.itemForm));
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
    this.itemForm.reset();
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
    this.formUpdated.emit(this.mapToEstimateItem(this.itemForm));
  }

  public onFormChange(){
    this.formUpdated.emit(this.mapToEstimateItem(this.itemForm));
  }
}
