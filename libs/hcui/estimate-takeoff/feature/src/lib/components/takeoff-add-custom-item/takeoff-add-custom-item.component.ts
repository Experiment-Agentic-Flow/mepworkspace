import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { PriceLaborQuantity, sizeValidator } from '@hcworkspace/hcui/shared/ui';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss'],
})
export class TakeoffAddCustomItemComponent implements OnInit, OnDestroy {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;
  @Output() formSubmitEvent = new EventEmitter();
  @Input() isFormSubmitted$: Observable<boolean>;
  @Input() isSpinnerVisible$: Observable<boolean>;

  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  itemForm: FormGroup;
  isFormSubmitted: boolean;
  priceLaborQuantity: PriceLaborQuantity;
  currencySymbol$ = this.stateService.currencySymbol$;
  featureWBS$: Observable<boolean>;
  alive = true;
  wbsNodes$: Observable<WbsNode[]>;
  selectedEstimateId: string;

  constructor(private formBuilder: FormBuilder, private stateService: StateService) {
    this.featureWBS$ = this.stateService.featureWBS$;
    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe((selectedId) => {
      this.selectedEstimateId = selectedId;
    });
  }

  ngOnInit() {
    this.initPriceLaborQuantity();
    this.itemForm = this.createFormObject();

    this.stateService.featureWBS$.pipe(takeWhile(() => this.alive)).subscribe((featureWBS) => {
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
        this.itemForm.addControl('workBreakdown', new FormControl(''));
      }
    });

    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.companyIndustry$ = this.stateService.companyIndustry$;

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
      quantity: 0,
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

  onFormSubmit() {
    this.isFormSubmitted = true;

    const sizeDataSizeCollapse = this.formatSizes(
      this.itemForm.value.sizeOne,
      this.itemForm.value.sizeTwo,
      this.itemForm.value.sizeThree
    );

    if (this.itemForm.valid) {
      const estimateLineItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        catalogNumber: this.itemForm.value.catalogNumber,
        itemDescription: this.itemForm.value.description,
        discountMultiplier: 1.0,
        estimateId: this.selectedEstimateId,
        id: null,
        itemId: null,
        itemType: this.itemForm.value.itemType,
        labor: this.priceLaborQuantity.labor.labor,
        laborTotal: this.priceLaborQuantity.labor.totalLabor,
        manufacturer: this.itemForm.value.manufacturer,
        material: this.itemForm.value.material,
        netPrice: 0,
        priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
        priceLaborUnitDisplayValue: this.priceLaborQuantity.priceLaborUnitDisplayValue,
        priceTotal: this.priceLaborQuantity.price.totalPrice,
        sizeString: sizeDataSizeCollapse,
        sizes: [this.itemForm.value.sizeOne, this.itemForm.value.sizeTwo, this.itemForm.value.sizeThree],
        unitPrice: this.priceLaborQuantity.price.price,
        quantity: this.priceLaborQuantity.quantity,
        wbsMetadata: {},
      };

      const selectedNode: WbsNode = this.itemForm.value.workBreakdown
        ? this.itemForm.value.workBreakdown
        : { id: null, treeId: null, nodeName: null, forestId: null };

      this.formSubmitEvent.emit({ estimateItem: estimateLineItem, node: selectedNode });
    }
  }

  formatSizes(sizeOne, sizeTwo, sizeThree) {
    let sizeDataSizeCollapse = null;
    if (sizeOne) {
      sizeDataSizeCollapse = sizeOne;
    }
    if (sizeTwo) {
      sizeDataSizeCollapse = sizeDataSizeCollapse + 'x' + sizeTwo;
    }
    if (sizeThree) {
      sizeDataSizeCollapse = sizeDataSizeCollapse + 'x' + sizeThree;
    }
    return sizeDataSizeCollapse;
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
