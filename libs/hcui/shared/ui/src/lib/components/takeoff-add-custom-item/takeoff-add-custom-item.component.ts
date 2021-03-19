import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Catalog, DiscriminatorIndustry, EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { PriceLaborQuantity } from '../../models/price-labor-quantity';
import { sizeValidator } from '../../validators/size-validator';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss'],
})
export class TakeoffAddCustomItemComponent implements OnInit, OnDestroy {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;

  @Output() customItemQuantityCleared = new EventEmitter();
  @Output() formCanceled = new EventEmitter();
  @Output() formInitialized = new EventEmitter<string>();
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
  itemId: string;
  itemForm: FormGroup;
  isFormSubmitted: boolean;
  priceLaborQuantity: PriceLaborQuantity;

  alive = true;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.initPriceLaborQuantity();
    this.itemForm = this.createFormObject();
    this.itemId = Guid.create().toString();

    console.log('form initialized - 1', this.itemId);
    this.formInitialized.emit(this.itemId);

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
      },
      { validators: sizeValidator }
    );
  }

  onMeasureTypeChanged($event) {
    this.measureTypeChanged.emit($event);
  }

  handleCustomItemDescriptionChanged($event) {
    this.itemDescriptionChanged.emit($event);
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemForm.valid) {
      const sizesDisplayValue = this.formatSizes(
        this.itemForm.value.sizeOne,
        this.itemForm.value.sizeTwo,
        this.itemForm.value.sizeThree
      );

      const discountMultiplier = 1.0;
      const estimateLineItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        catalogNumber: this.itemForm.value.catalogNumber,
        itemDescription: this.itemForm.value.description,
        discountMultiplier: discountMultiplier,
        estimateId: this.selectedEstimateId,
        id: this.itemId,
        itemId: null,
        itemType: this.itemForm.value.itemType,
        labor: this.priceLaborQuantity.labor.labor,
        laborTotal: this.priceLaborQuantity.labor.totalLabor,
        manufacturer: this.itemForm.value.manufacturer,
        material: this.itemForm.value.material,
        netPrice: this.priceLaborQuantity.price.price * discountMultiplier,
        priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
        priceLaborUnitDisplayValue: this.priceLaborQuantity.priceLaborUnitDisplayValue,
        priceTotal: this.priceLaborQuantity.price.totalPrice,
        sizeString: sizesDisplayValue,
        sizes: [this.itemForm.value.sizeOne, this.itemForm.value.sizeTwo, this.itemForm.value.sizeThree],
        unitPrice: this.priceLaborQuantity.price.price,
        quantity: this.priceLaborQuantity.quantity,
        wbsMetadata: {},
        isAssembly: false
      };

      const selectedNode: WbsNode = this.itemForm.value.workBreakdown
        ? this.itemForm.value.workBreakdown
        : { id: null, treeId: null, nodeName: null, forestId: null };

      this.formSubmitEvent.emit({ estimateItem: estimateLineItem, node: selectedNode });
    }
  }

  onCancelForm() {
    this.formCanceled.emit();
  }

  onQuantityCleared() {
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
  }
}
