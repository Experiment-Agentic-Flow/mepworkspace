import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { QuantityIs } from '@hcworkspace/hcui/item-manager/model';
import { CustomItemFormModel, QuantityType } from '@hcworkspace/hcui/item-manager/data-access';
import { sizeType, sizeValidator } from '@hcworkspace/hcui/shared/ui';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-mycontent-custom-item',
  templateUrl: './create-custom-item.component.html',
  styleUrls: ['./create-custom-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCustomItemComponent implements OnInit, OnDestroy {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;

  @Input() materialsList: string[];
  @Input() itemTypesList: string[];
  @Input() manufacturersList: string[];
  @Input() selectCachedCreateCustomItemFormData: CustomItemFormModel;
  @Input() isSwissRegion: boolean;
  @Input() isEUContent: boolean;
  @Input() industry: DiscriminatorIndustry;
  @Input() formTitle: string;
  @Input() selectedItem: CustomItemFormModel;
  @Input() inEditMode: boolean;
  @Input() isSliderOpen: boolean;

  @Output() createCustomItem = new EventEmitter();
  @Output() editCustomItem = new EventEmitter();
  @Output() updateCreateItemFormState = new EventEmitter();
  @Output() cancelEditClicked = new EventEmitter();
  @Output() closeSliderPanel = new EventEmitter();

  createCustomItemViewModel: CustomItemFormModel;
  alive = true;
  isElectricalIndustry = false;
  customItemForm: FormGroup;
  isFormSubmitted = false; // part of form validation criteria
  isChanged = false;
  quantityIs: Array<QuantityType> = [
    { value: QuantityIs.CountBased, localizedLabelKey: 'count-based' },
    { value: QuantityIs.LengthBased, localizedLabelKey: 'length-based' },
  ];
  isPriceAndLaborUnitFeatureEnabled = false;

  public static getEmptyCreateCustomItemViewModel() {
    return <CustomItemFormModel>{
      description: '',
      catalogNumber: '',
      price: null,
      pricePer: '1',
      priceQuantity: 1,
      laborQuantity: 1,
      labor: null,
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      sizes: [],
      material: null,
      itemType: null,
      manufacturer: null,
      quantityIs: QuantityIs.CountBased,
    };
  }

  constructor(
    private formBuilder: FormBuilder,
    private decimalPipe: DecimalPipe,
    private stateService: StateService,
    private cdRef: ChangeDetectorRef
  ) {
    //needs to be created before inputs are set
    this.setFormData();
    this.isElectricalIndustry = this.industry === DiscriminatorIndustry.Electrical;
    this.stateService.priceAndLaborUnitFeatureEnabled$.pipe(takeWhile(() => this.alive)).subscribe((enabled) => {
      this.isPriceAndLaborUnitFeatureEnabled = enabled;
      this.cdRef.markForCheck();
    });
  }

  setFormData() {
    this.createCustomItemViewModel =
      this.selectCachedCreateCustomItemFormData || CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.customItemForm = this.createFormObject(this.createCustomItemViewModel);
  }

  public get price() {
    return this.customItemForm.get('price') || null;
  }

  public get pricePer() {
    return this.customItemForm.get('pricePer') || null;
  }

  public get priceQuantity() {
    return this.customItemForm.get('priceQuantity') || null;
  }

  public get laborQuantity() {
    return this.customItemForm.get('laborQuantity') || null;
  }

  public get labor() {
    return this.customItemForm.get('labor') || null;
  }

  public get description() {
    return this.customItemForm.get('description') || null;
  }

  onFormSubmit() {
    this.isFormSubmitted = true;
    const { sizeOne, sizeTwo, sizeThree } = this.customItemForm.value;
    this.customItemForm.value.sizes = [sizeOne, sizeTwo, sizeThree];
    this.customItemForm.value.selectedSize = sizeOne;

    if (this.isPriceAndLaborUnitFeatureEnabled) {
      this.customItemForm.value.pricePer = this.customItemForm.value.priceQuantity;
    }

    //trim white space from the back and front of strings that make up list items
    for (const prop of ['material', 'itemType', 'manufacturer', 'catalogNumber']) {
      this.customItemForm.value[prop] = this.customItemForm.value[prop]
        ? this.customItemForm.value[prop].trim()
        : this.customItemForm.value[prop];
    }

    if (this.customItemForm.valid) {
      if (this.inEditMode) {
        this.editCustomItem.emit(this.customItemForm.value);
      } else {
        this.createCustomItem.emit(this.customItemForm.value);
        this.clearForm();
      }
      this.isFormSubmitted = false;
    }
  }

  closePanel() {
    this.closeSliderPanel.emit();
  }

  ngOnInit() {}

  public ngOnDestroy(): void {
    this.alive = false;
  }

  clearForm() {
    if (!this.inEditMode) {
      this.createCustomItemViewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      this.customItemForm.reset({
        pricePer: this.createCustomItemViewModel.pricePer,
        quantityIs: this.createCustomItemViewModel.quantityIs,
        description: this.createCustomItemViewModel.description,
        priceQuantity: this.createCustomItemViewModel.priceQuantity,
        laborQuantity: this.createCustomItemViewModel.laborQuantity,
      });
      this.setSizeFieldsDisabled();
      this.updateCreateItemFormState.emit(this.customItemForm.value);
    } else {
      this.cancelEditClicked.emit();
    }
  }

  clearDescription() {
    this.customItemForm.controls['description'].reset();
  }

  onOpen() {
    this.isFormSubmitted = false;
    if (this.inEditMode) {
      this.editForm(this.selectedItem);
    } else {
      this.setFormData();
    }

    if (this.itemCatalogDescription && this.itemCatalogDescription.txtItemDescription) {
      this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
    }
  }

  //Happens when you change any field on the form.
  public onChange($event) {
    if (!this.inEditMode) {
      // getRawValue includes disabled sizes, .value does not
      // https://stackoverflow.com/questions/40148102/angular-2-disabled-controls-do-not-get-included-in-the-form-value
      this.updateCreateItemFormState.emit(this.customItemForm.getRawValue());
    }
  }

  numericOnly(event: KeyboardEvent) {
    const allowed = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', ','];
    if (!allowed.includes(event.key)) {
      event.preventDefault();
    }
  }

  public formatPrice() {
    const priceString: string = (this.price.value || '').replace(/,/g, '');
    let value = Number.parseFloat(priceString);
    if (isNaN(value)) {
      value = null;
    }
    if (value >= 0) {
      this.price.setValue(value);

      if (!this.price.errors) {
        this.price.setValue(this.decimalPipe.transform(value, '1.2-2'));
      }
    }
  }

  public formatLabor() {
    const laborString: string = (this.labor.value || '').replace(/,/g, '');
    let value = Number.parseFloat(laborString);
    if (isNaN(value)) {
      value = null;
    }
    if (value >= 0) {
      this.labor.setValue(value);

      if (!this.labor.errors) {
        this.labor.setValue(this.decimalPipe.transform(value, '1.3-3'));
      }
    }
  }

  public formatPricePer() {
    if (this.pricePer.value < 1) {
      this.pricePer.setValue(1);
    }
  }

  formatPriceQuantity() {
    if (this.priceQuantity.value < 1) {
      this.priceQuantity.setValue(1);
    }
  }

  formatLaborQuantity() {
    if (this.laborQuantity.value < 1) {
      this.laborQuantity.setValue(1);
    }
  }

  editForm(customItemViewModel: CustomItemFormModel) {
    this.isFormSubmitted = false;
    this.customItemForm.reset({
      description: customItemViewModel.description,
      catalogNumber: customItemViewModel.catalogNumber,
      price: customItemViewModel.price,
      pricePer: customItemViewModel.pricePer,
      priceQuantity: customItemViewModel.priceQuantity,
      laborQuantity: customItemViewModel.laborQuantity,
      labor: customItemViewModel.labor,
      sizeOne: customItemViewModel.sizes[0],
      sizeTwo: { value: customItemViewModel.sizes[1], disabled: !customItemViewModel.sizes[0] },
      sizeThree: {
        value: customItemViewModel.sizes[2],
        disabled: !customItemViewModel.sizes[1] || !customItemViewModel.sizes[0],
      },
      material: customItemViewModel.material,
      itemType: customItemViewModel.itemType,
      manufacturer: customItemViewModel.manufacturer,
      quantityIs: customItemViewModel.quantityIs,
    });
  }

  public createFormObject(viewModel: CustomItemFormModel) {
    if (!viewModel) {
      return null;
    }

    return this.formBuilder.group(
      {
        description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
        catalogNumber: viewModel.catalogNumber,
        price: [viewModel.price, [Validators.min(0.0), Validators.max(999999.0)]],
        pricePer: viewModel.pricePer,
        priceQuantity: viewModel.priceQuantity,
        laborQuantity: viewModel.laborQuantity,
        labor: [viewModel.labor, [Validators.min(0.0)]],
        sizeOne: viewModel.sizeOne,
        sizeTwo: { value: viewModel.sizeTwo, disabled: !viewModel.sizeOne },
        sizeThree: { value: viewModel.sizeThree, disabled: !viewModel.sizeTwo || !viewModel.sizeOne },
        material: viewModel.material,
        itemType: viewModel.itemType,
        manufacturer: viewModel.manufacturer,
        quantityIs: viewModel.quantityIs,
      },
      { validators: sizeValidator }
    );
  }

  resetSize(sizeId: sizeType) {
    this.customItemForm.controls[sizeId].reset();
    this.setSizeFieldsDisabled();
  }

  setSizeFieldsDisabled() {
    const sizeOneControl = this.customItemForm.controls['sizeOne'];
    const sizeTwoControl = this.customItemForm.controls['sizeTwo'];
    const sizeThreeControl = this.customItemForm.controls['sizeThree'];

    if (!sizeOneControl?.value) {
      sizeTwoControl?.disable();
    } else {
      sizeTwoControl?.enable();
    }
    if (!sizeTwoControl?.value || !sizeOneControl?.value) {
      sizeThreeControl?.disable();
    } else {
      sizeThreeControl?.enable();
    }
  }
}
