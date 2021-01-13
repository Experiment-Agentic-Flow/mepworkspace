import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  CreateCustomItemFormModel,
  PriceLaborQuantity,
  sizeValidator,
  wbsSetMockItems$,
  WbsSet
} from '@hcworkspace/hcui/shared/ui';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { EstimateLineItem, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';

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
  materialsList: string[] = [];
  itemTypesList: string[] = [];
  manufacturersList: string[] = [];
  createCustomItemViewModel: CreateCustomItemFormModel;
  itemForm: FormGroup;
  isFormSubmitted: boolean;
  priceLaborQuantity: PriceLaborQuantity;
  currencySymbol$ = this.stateService.currencySymbol$;
  featureWBS$: Observable<boolean>;
  alive = true;
  wbsSetItems$: Observable<WbsSet[]>;
  selectedEstimateId: string;

  //tODO: remove this?
  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      catalogNumber: '',
      price: 0,
      pricePer: '',
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      sizes: [],
      material: null,
      itemType: null,
      manufacturer: ''
    };
  }

  constructor(private formBuilder: FormBuilder, private stateService: StateService, private estimateTakeoffFacade: EstimateTakeoffFacade) {
    this.featureWBS$ = this.stateService.featureWBS$;
  }

  ngOnInit() {
    this.priceLaborQuantity = {
      price: {
        price: 0
      },
      labor: {
        labor: 0
      },
      quantity: 0,
      priceLaborUnit: '1'
    };

    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm = this.createFormObject(this.createCustomItemViewModel);

    this.stateService.featureWBS$.pipe(takeWhile(() => this.alive)).subscribe(featureWBS => {
      if (featureWBS) {
        this.wbsSetItems$ = wbsSetMockItems$;
        this.itemForm.addControl('workBreakdown', new FormControl(''));
      }
    });

    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.companyIndustry$ = this.stateService.companyIndustry$;

    this.stateService.selectedEstimateId$.pipe(takeWhile(() => this.alive)).subscribe(selectedId => {
        this.selectedEstimateId = selectedId;
    });
  }

  public createFormObject(viewModel: CreateCustomItemFormModel): FormGroup {
    if (!viewModel) {
      return null;
    }

    return this.formBuilder.group(
      {
        description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
        catalogNumber: viewModel.catalogNumber,
        sizeOne: viewModel.sizeOne,
        sizeTwo: { value: viewModel.sizeTwo, disabled: !viewModel.sizeOne },
        sizeThree: { value: viewModel.sizeThree, disabled: !viewModel.sizeTwo || !viewModel.sizeOne },
        itemType: viewModel.itemType,
        manufacturer: viewModel.manufacturer
      },
      { validators: sizeValidator }
    );
  }

  onFormSubmit() {
    this.isFormSubmitted = true;
    debugger
    if (this.itemForm.valid) {
      const { sizeOne, sizeTwo, sizeThree } = this.itemForm.value;
      this.itemForm.value.sizes = [sizeOne, sizeTwo, sizeThree]

      let estimateItem: EstimateLineItem = {
        catalog: Catalog.Custom,
        catalogNumber: this.itemForm.value.catalogNumber,
        description: this.itemForm.value.description,
        discountMultiplier: 0,
        estimateId: this.selectedEstimateId,
        id: null,
        itemId: null,
        itemName: null,
        itemType: this.itemForm.value.itemType,
        labor: this.priceLaborQuantity.labor.labor,
        laborTotal: this.priceLaborQuantity.labor.totalLabor,
        manufacturer: this.itemForm.value.manufacturer,
        netPrice: 0,
        pricePerUnit: 'E',
        priceLaborUnit: this.priceLaborQuantity.priceLaborUnit,
        priceTotal: this.priceLaborQuantity.price.totalPrice,
        sizeId: null,
        sizes: this.itemForm.value.sizes,
        unitPrice: 0,
        quantity: this.priceLaborQuantity.quantity
      };

      this.estimateTakeoffFacade.addItem(estimateItem);
      this.clearForm();
    }
  }

  clearForm() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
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
