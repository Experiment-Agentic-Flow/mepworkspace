import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
<<<<<<< HEAD
import { Catalog, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
=======
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
>>>>>>> 015d9633ac1024a1f7e4d8b745c2ce2707c40d05
import { EstimateLineItem, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { CreateCustomItemFormModel, sizeValidator, wbsSetMockItems$, WbsSet } from '@hcworkspace/hcui/shared/ui';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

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

  @Output() public closeEvent = new EventEmitter<boolean>();

  createCustomItemViewModel: CreateCustomItemFormModel;
  itemForm: FormGroup;
  isFormSubmitted: boolean;

  featureWBS$: Observable<boolean>;
  alive = true;
  wbsSetItems$: Observable<WbsSet[]>;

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

  constructor(private formBuilder: FormBuilder, private stateService: StateService, private estimateTakeoffFacade: EstimateTakeoffFacade) {
    this.featureWBS$ = this.stateService.featureWBS$;
  }

  ngOnInit() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm = this.createFormObject(this.createCustomItemViewModel);

    this.stateService.featureWBS$.pipe(takeWhile(()=>this.alive)).subscribe(featureWBS => {
      if (featureWBS) {
        this.wbsSetItems$ = wbsSetMockItems$;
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
    if (this.itemForm.valid) {
      const item = <EstimateLineItem>{
        estimateId: '0000-1111-2222',
        itemId: 'itemId100',
        catalogueNumber: 'WA180',
        itemName: 'item Name',
        discountMultiplier: 1,
        labor: 5,
        laborTotal: 1,
        priceLaborUnit: '1',
        netPrice: 10,
        pricePerUnit: 'Ft',
        quantity: 2,
        sizeId: '6',
        unitPrice: 0,
        catalog: Catalog.Custom
      };
      this.estimateTakeoffFacade.addItem(item);
      this.isFormSubmitted = true;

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
}
