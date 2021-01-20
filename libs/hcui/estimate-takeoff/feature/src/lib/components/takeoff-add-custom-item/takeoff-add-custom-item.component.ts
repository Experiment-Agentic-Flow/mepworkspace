import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem } from '../../models/estimate-line-item';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  CreateCustomItemFormModel,
  PriceLaborQuantity,
  sizeValidator
} from '@hcworkspace/hcui/shared/ui';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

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
  estimateLineItem: EstimateLineItem;

  currencySymbol$ = this.stateService.currencySymbol$;

  featureWBS$: Observable<boolean>;
  alive = true;
  wbsNodes$: Observable<WbsNode[]>;

  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      catalogNumber: '',
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      sizes: [],
      material: null,
      itemType: null,
      manufacturer: null
    };
  }

  constructor(private formBuilder: FormBuilder, private stateService: StateService) {
    this.featureWBS$ = this.stateService.featureWBS$;
  }

  ngOnInit() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm = this.createFormObject(this.createCustomItemViewModel);

    // this is used for testing purposed so QA can be done on develop
    // once the task to integrate the value from search is done, this can be removed
    this.estimateLineItem = <EstimateLineItem>{
      id: 'test',
      estimateId: 'test',
      itemId: 'test',
      catalogueNumber: 'WA180',
      itemName: 'test',
      discountMultiplier: 0,
      labor: 0,
      laborTotal: 0,
      priceLaborUnit: '1',
      netPrice: 0,
      pricePerUnit: 'Ft',
      quantity: 0,
      sizeId: '6',
      unitPrice: 0
    };

    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.netPrice
      },
      labor: {
        labor: this.estimateLineItem.labor
      },
      quantity: this.estimateLineItem.quantity,
      priceLaborUnit: this.estimateLineItem.priceLaborUnit
    };
    this.stateService.featureWBS$.pipe(takeWhile(() => this.alive)).subscribe(featureWBS => {
      if (featureWBS) {
        this.wbsNodes$ = this.stateService.customerWbsNodes$;
        this.itemForm.addControl('workBreakdown', new FormControl(''));
      }
    });
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.companyIndustry$ = this.stateService.companyIndustry$;
  }

  public createFormObject(viewModel: CreateCustomItemFormModel) {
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
        material: viewModel.material,
        itemType: viewModel.itemType,
        manufacturer: viewModel.manufacturer
      },
      { validators: sizeValidator }
    );
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemForm.valid) {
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
