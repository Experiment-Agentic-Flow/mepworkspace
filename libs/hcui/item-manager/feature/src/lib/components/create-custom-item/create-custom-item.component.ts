import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DiscriminatorIndustry, QuantityIs } from '@hcworkspace/data-models/estimate-models';
import { CustomItemFormModel, QuantityType } from '@hcworkspace/hcui/item-manager/data-access';
import { sizeType, sizeValidator } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-mycontent-custom-item',
  templateUrl: './create-custom-item.component.html',
  styleUrls: ['./create-custom-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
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
  @Input() formTitle : string;
  _selectedItem: CustomItemFormModel
  @Input() set selectedItem(value: CustomItemFormModel){
    this._selectedItem = value;
    if (this._selectedItem && this.canEdit){
        this.inEditMode = true;
        this.editForm(this._selectedItem);
    }
    else {
      this.inEditMode = false;
      this.setFormData();
    }
  }

  @Input() canEdit: boolean;
  @Input() isSliderOpen: boolean;

  @Output() createCustomItem = new EventEmitter();
  @Output() editCustomItem = new EventEmitter();
  @Output() updateCreateItemFormState = new EventEmitter();
  @Output() cancelEditClicked = new EventEmitter();
  @Output() onClosePanel = new EventEmitter();

  inEditMode = false;
  createCustomItemViewModel: CustomItemFormModel;
  alive = true;
  isElectricalIndustry = false;
  customItemForm: FormGroup;
  isFormSubmitted = false;
  isChanged = false;
  quantityIs: Array<QuantityType> = [
    { value: QuantityIs.CountBased, localizedLabelKey: 'count-based' },
    { value: QuantityIs.LengthBased, localizedLabelKey: 'length-based' }];

  public static getEmptyCreateCustomItemViewModel() {
    return <CustomItemFormModel>{
      description: '',
      catalogNumber:'',
      price: null,
      pricePer: '1',
      labor: null,
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      sizes: [],
      material: null,
      itemType: null,
      manufacturer: null,
      quantityIs: QuantityIs.CountBased
    };
  }

  constructor(
    private formBuilder: FormBuilder,
    private decimalPipe: DecimalPipe
  ) {
    //needs to be created before inputs are set
    this.setFormData();
    this.isElectricalIndustry = this.industry === DiscriminatorIndustry.Electrical;
  }

  setFormData(){
    this.createCustomItemViewModel = this.selectCachedCreateCustomItemFormData || CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.customItemForm = this.createFormObject(this.createCustomItemViewModel);
  }

  public get price() {
    return this.customItemForm.get('price') || null;
  }

  public get pricePer() {
    return this.customItemForm.get('pricePer') || null;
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
    this.customItemForm.value.sizes = [sizeOne, sizeTwo, sizeThree]
    this.customItemForm.value.selectedSize = sizeOne;

    //trim white space from the back and front of strings that make up list items
    for (const prop of ["material", "itemType", "manufacturer", "catalogNumber"]) {
      this.customItemForm.value[prop] = this.customItemForm.value[prop] ? this.customItemForm.value[prop].trim() : this.customItemForm.value[prop];
    }

    if (this.customItemForm.valid) {
      if (this._selectedItem){
        this.editCustomItem.emit(this.customItemForm.value);
      }
      else{
        this.createCustomItem.emit(this.customItemForm.value);
        this.clearForm();
      }

    }
  }

  closePanel() {
    this.onClosePanel.emit();
  }

  ngOnInit() {  }

  public ngOnDestroy(): void {
    this.alive = false;
  }

  clearForm() {
    if (!this._selectedItem){
      this.createCustomItemViewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
      this.isFormSubmitted = false;
      this.customItemForm.reset({
        pricePer: this.createCustomItemViewModel.pricePer,
        quantityIs: this.createCustomItemViewModel.quantityIs
      });
      this.setSizeFieldsDisabled();
      this.itemCatalogDescription?.txtItemDescription.nativeElement.focus();
      this.updateCreateItemFormState.emit(this.customItemForm.value);
    }
    else{
      this.cancelEditClicked.emit();
    }
    
  }

  clearDescription() {
    this.customItemForm.controls['description'].reset();
  }

  onOpen() {
    if (this.itemCatalogDescription && this.itemCatalogDescription.txtItemDescription) {
      this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
    }
  }

  //Happens when you change any field on the form.
  public onChange($event) {
    if(!this.inEditMode){
      this.updateCreateItemFormState.emit(this.customItemForm.getRawValue()); // getRawValue includes disabled sizes, .value does not (https://stackoverflow.com/questions/40148102/angular-2-disabled-controls-do-not-get-included-in-the-form-value)
    }
  }

  numericOnly(event: KeyboardEvent) {
    const allowed = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', ','];
    if (!(allowed.includes(event.key))) {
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

  editForm(customItemViewModel: CustomItemFormModel) {
    this.isFormSubmitted = false;    
    this.customItemForm.reset(
      {
        description:customItemViewModel.description,
        catalogNumber: customItemViewModel.catalogNumber,
        price: customItemViewModel.price,
        pricePer: customItemViewModel.pricePer,
        labor: customItemViewModel.labor, 
        sizeOne: customItemViewModel.sizes[0],
        sizeTwo: { value: customItemViewModel.sizes[1], disabled: !customItemViewModel.sizes[0] },
        sizeThree: { value: customItemViewModel.sizes[2], disabled: (!customItemViewModel.sizes[1] || !customItemViewModel.sizes[0]) },
        material: customItemViewModel.material,
        itemType: customItemViewModel.itemType,
        manufacturer: customItemViewModel.manufacturer,
        quantityIs: customItemViewModel.quantityIs
  });
    this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
  }


  public createFormObject(viewModel: CustomItemFormModel) {
    if (!viewModel)
      return null;

    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      catalogNumber: viewModel.catalogNumber,
      price: [viewModel.price, [Validators.min(0.00), Validators.max(999999.00)]],
      pricePer: viewModel.pricePer,
      labor: [viewModel.labor, [Validators.min(0.00)]],
      sizeOne: viewModel.sizeOne,
      sizeTwo: { value: viewModel.sizeTwo, disabled: !viewModel.sizeOne },
      sizeThree: { value: viewModel.sizeThree, disabled: (!viewModel.sizeTwo || !viewModel.sizeOne) },
      material: viewModel.material,
      itemType: viewModel.itemType,
      manufacturer: viewModel.manufacturer,
      quantityIs: viewModel.quantityIs
    }, { validators: sizeValidator });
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
    }
    else {
      sizeTwoControl?.enable();
    }
    if (!sizeTwoControl?.value || !sizeOneControl?.value) {
      sizeThreeControl?.disable();
    }
    else {
      sizeThreeControl?.enable();
    }
  }
}
