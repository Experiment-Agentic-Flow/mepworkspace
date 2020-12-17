import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateCustomItemFormModel, PriceLabor } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../../application-services/state.service';
import { EstimateLineItem } from '../../models/estimate-line-item';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss']
})
export class TakeoffAddCustomItemComponent implements OnInit {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;

  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closeEvent = new EventEmitter<boolean>();

  createCustomItemViewModel: CreateCustomItemFormModel;
  itemCatalogDescriptionForm: FormGroup;
  isFormSubmitted: boolean;
  priceLabor: PriceLabor;
  estimateLineItem: EstimateLineItem;

  currencySymbol$ = this.stateService.currencySymbol$;

  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      catalogNumber: ''
    };
  }

  constructor(private formBuilder: FormBuilder, private stateService: StateService) {}

  ngOnInit() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemCatalogDescriptionForm = this.createFormObject(this.createCustomItemViewModel);


    // this is used for testing purposed so QA can be done on develop
    // once the task to integrate the value from search is done, this can be removed
    this.estimateLineItem = <EstimateLineItem>{
      id: 'test',
      estimateId: 'test',
      itemId: 'test',
      catalogueNumber: 'WA180',
      itemName: 'test',
      discountMultiplier: 0,
      labor: 5,
      laborTotal: 0,
      laborUnits: 'test',
      netPrice: 10,
      pricePerUnit: 'Ft',
      quantity: 1,
      sizeId: '6',
      unitLabor: 'test',
      unitPrice: 0
    };

    this.priceLabor = {
      price: {
        price: this.estimateLineItem.netPrice,
        priceLaborUnit: this.estimateLineItem.unitLabor,
        quantity: this.estimateLineItem.quantity
      },
      labor: {
        labor: this.estimateLineItem.labor,
        priceLaborUnit: this.estimateLineItem.laborUnits,
        quantity: this.estimateLineItem.quantity
      }
    };
  }

  closePanel() {
    this.isPanelOpen = false;
    this.closeEvent.emit(true);
  }

  public createFormObject(viewModel: CreateCustomItemFormModel) {
    if (!viewModel) {
      return null;
    }

    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      catalogNumber: viewModel.catalogNumber
    });
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemCatalogDescriptionForm.valid) {
      this.clearForm();
    }
  }

  clearForm() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemCatalogDescriptionForm.reset();
    this.isFormSubmitted = false;
    this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
  }

  onOpen() {
    this.clearForm();
  }
}
