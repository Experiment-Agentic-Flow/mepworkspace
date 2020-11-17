import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  QuantityIs,
  CreateCustomItemFormModel,
  QuantityType,
  ActiveArea
} from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { ApplicationSettingsApiService } from '../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { sizeValidator } from '../../../../../../hcui/item-manager/feature/src/lib/validators/size-validator';

@Component({
  selector: 'mep-create-custom-item',
  templateUrl: './create-custom-item.component.html',
  styleUrls: ['./create-custom-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateCustomItemComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild('txtItemDescription') txtItemDescription;
  @Input() canOpenModal: boolean;
  @Input() materialsList: string[];
  @Input() itemTypesList: string[];
  @Input() manufacturersList: string[];
  @Input() activeArea: ActiveArea;
  @Input() selectCachedCreateCustomItemFormData: CreateCustomItemFormModel;
  @Input() shouldClearForm: boolean;

  @Output() loadMaterialsList = new EventEmitter();
  @Output() loadItemTypesList = new EventEmitter();
  @Output() loadManufacturersList = new EventEmitter();
  @Output() closeCreateCustomItemModal = new EventEmitter();
  @Output() createCustomItem = new EventEmitter();
  @Output() updateCreateItemFormState = new EventEmitter();
  @Output() setClearForm = new EventEmitter();

  createCustomItemViewModel: CreateCustomItemFormModel;
  selectedItemListId = '';
  alive = true;

  isElectricalIndustry = false;
  isEURegion = false;
  isSwissRegion = false;
  customItemForm: FormGroup;
  isFormSubmitted = false;

  isChanged = false;
  quantityIs: Array<QuantityType> = [
    { value: QuantityIs.CountBased, localizedLabelKey: 'count-based' },
    { value: QuantityIs.LengthBased, localizedLabelKey: 'length-based' }];

  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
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
    private translocoService: TranslocoService,
    private applicationSettingsApiService: ApplicationSettingsApiService,
    private formBuilder: FormBuilder,
    private decimalPipe: DecimalPipe
  ) {
    applicationSettingsApiService.isSwissRegion$.pipe(takeWhile(_ => this.alive)).subscribe(isSwiss => this.isSwissRegion = isSwiss);
    applicationSettingsApiService.isEUContent$.pipe(takeWhile(_ => this.alive)).subscribe(isEU => this.isEURegion = isEU);
    applicationSettingsApiService.companyIndustry$.pipe(takeWhile(_ => this.alive)).subscribe(industry => this.isElectricalIndustry = industry === 'Electrical');

    this.loadMaterialsList.emit();
    this.loadItemTypesList.emit();
    this.loadManufacturersList.emit();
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
    this.customItemForm.value.parentId = this.selectedItemListId;
    const { sizeOne, sizeTwo, sizeThree } = this.customItemForm.value;
    this.customItemForm.value.sizes = [sizeOne, sizeTwo, sizeThree]
    this.customItemForm.value.selectedSize = sizeOne;

    //trim white space from the back and front of strings that make up list items
    this.customItemForm.value.material = this.customItemForm.value.material ? this.customItemForm.value.material.trim() : this.customItemForm.value.material;
    this.customItemForm.value.itemType = this.customItemForm.value.itemType ? this.customItemForm.value.itemType.trim() : this.customItemForm.value.itemType;
    this.customItemForm.value.manufacturer = this.customItemForm.value.manufacturer ? this.customItemForm.value.manufacturer.trim() : this.customItemForm.value.manufacturer;
    
    if (this.customItemForm.valid) {
      this.createCustomItem.emit(this.customItemForm.value);
    }
          
    if (this.shouldClearForm) {
      this.clearForm();
    }
  }

  ngOnInit() {
    this.selectedItemListId = this.activeArea?.id;
    this.createCustomItemViewModel = this.selectCachedCreateCustomItemFormData || CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.customItemForm = this.createFormObject(this.createCustomItemViewModel);
   }

  ngOnChanges(changes: SimpleChanges): void {
    console.log(changes);
    // this.selectedItemListId = changes.activeArea?.currentValue.id;
    // this.createCustomItemViewModel = changes.selectCachedCreateCustomItemFormData?.currentValue || CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
    // this.customItemForm = this.createFormObject(this.createCustomItemViewModel);
  }

  closePanel() {
    this.closeCreateCustomItemModal.emit();
  }

  public ngOnDestroy(): void {
    this.alive = false;
  }

  clearForm() {
    this.createCustomItemViewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.isFormSubmitted = false;
    this.customItemForm.reset({
      pricePer: this.createCustomItemViewModel.pricePer,
      quantityIs: this.createCustomItemViewModel.quantityIs
    });
    this.setSizeFieldsDisabled();
    this.txtItemDescription.nativeElement.focus();
    this.updateCreateItemFormState.emit({ formState: this.customItemForm.value, itemList: this.selectedItemListId });
    this.setClearForm.emit(false);
  }

  onOpen() {
    if (this.txtItemDescription) {
      this.txtItemDescription.nativeElement.focus();
    }
  }

  //Happens when you change any field on the form.
  public onChange($event) {
    this.updateCreateItemFormState.emit({formState: this.customItemForm.getRawValue(), itemList:this.selectedItemListId}); // getRawValue includes disabled sizes, .value does not (https://stackoverflow.com/questions/40148102/angular-2-disabled-controls-do-not-get-included-in-the-form-value)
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



  public createFormObject(viewModel: CreateCustomItemFormModel) {
    if (!viewModel)
      return null;

    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      price: [viewModel.price, [Validators.min(0.00), Validators.max(99999.00)]],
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

  resetSizeOne() {
    this.customItemForm.controls['sizeOne'].reset();
    this.setSizeFieldsDisabled();
  }

  resetSizeTwo() {
    this.customItemForm.controls['sizeTwo'].reset();
    this.setSizeFieldsDisabled();
  }

  resetSizeThree() {
    this.customItemForm.controls['sizeThree'].reset();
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

