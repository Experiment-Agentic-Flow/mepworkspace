import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { PriceLaborQuantity, sizeValidator, wbsSetMockItems$, WbsSet } from '@hcworkspace/hcui/shared/ui';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/data-access';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss']
})
export class TakeoffAddCustomItemComponent implements OnInit, OnDestroy {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;

  isSwissRegion$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  itemForm: FormGroup;
  isFormSubmitted: boolean;
  priceLaborQuantity: PriceLaborQuantity;
  currencySymbol$ = this.stateService.currencySymbol$;
  featureWBS$: Observable<boolean>;
  alive = true;
  wbsSetItems$: Observable<WbsSet[]>;
  selectedEstimateId: string;
  showBusy: boolean;

  constructor(private formBuilder: FormBuilder, private stateService: StateService) {
    this.featureWBS$ = this.stateService.featureWBS$;
    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe(selectedId => {
      this.selectedEstimateId = selectedId;
    });
  }

  ngOnInit() {
    this.initPriceLaborQuantity();
    this.itemForm = this.createFormObject();

    this.stateService.featureWBS$.pipe(takeWhile(() => this.alive)).subscribe(featureWBS => {
      if (featureWBS) {
        this.wbsSetItems$ = wbsSetMockItems$;
        this.itemForm.addControl('workBreakdown', new FormControl(''));
      }
    });

    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.companyIndustry$ = this.stateService.companyIndustry$;
  }

  initPriceLaborQuantity() {
    this.priceLaborQuantity = {
      price: {
        price: 0,
      },
      labor: {
        labor: 0
      },
      quantity: 0,
      priceLaborUnit: '1'
    };
  }

  public createFormObject(): FormGroup {
    return this.formBuilder.group(
      {
        description: [Validators.required, Validators.maxLength(100)],
        catalogNumber: '',
        sizeOne: '',
        sizeTwo: { value: '', disabled: true },
        sizeThree: { value: '', disabled: true },
        itemType: '',
        manufacturer: '',
        material: ''
      },
      { validators: sizeValidator }
    );
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemForm.valid) {
      const { sizeOne, sizeTwo, sizeThree } = this.itemForm.value;
      this.itemForm.value.sizes = [sizeOne, sizeTwo, sizeThree];

      let estimateItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        catalogNumber: this.itemForm.value.catalogNumber,
        itemDescription: this.itemForm.value.description,
        discountMultiplier: 0,
        estimateId: this.selectedEstimateId,
        id: null,
        itemId: null,
        itemType: this.itemForm.value.itemType,
        labor: Number(this.priceLaborQuantity.labor.labor),
        laborTotal: this.priceLaborQuantity.labor.totalLabor,
        manufacturer: this.itemForm.value.manufacturer,
        material: this.itemForm.value.material,
        netPrice: 0,
        priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
        priceTotal: this.priceLaborQuantity.price.totalPrice,
        size: null,
        sizes: this.itemForm.value.sizes,
        unitPrice: Number(this.priceLaborQuantity.price.price),
        quantity: this.priceLaborQuantity.quantity
      };

      this.stateService.addEstimateLineItem(estimateItem);
      this.showBusy = true;
    }

    this.stateService.isItemAdded$.pipe(takeWhile(() => this.alive)).subscribe(isItemAdded => {
      if (isItemAdded) {
        this.showBusy = false;
        this.clearForm();
      }
    });
  }

  clearForm() {
    this.itemForm.reset();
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
    const { price, labor, priceLaborUnit } = this.priceLaborQuantity;
    this.priceLaborQuantity = { price, labor, quantity, priceLaborUnit };
  }
}
