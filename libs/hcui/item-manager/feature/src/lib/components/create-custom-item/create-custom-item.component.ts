import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  ItemManagerFacade,
  QuantityIs,
  CreateCustomItemFormModel,
  QuantityType
} from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { take, takeWhile} from 'rxjs/operators';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { sizeValidator } from '../../validators/size-validator';

@Component({
  selector: 'mep-create-custom-item',
  templateUrl: './create-custom-item.component.html',
  styleUrls: ['./create-custom-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateCustomItemComponent implements OnInit, OnDestroy {
  @ViewChild('txtItemDescription') txtItemDescription;
  @Input() canOpenModal: boolean;

  isChanged = false;
  quantityIs: Array<QuantityType> = [
    { value: QuantityIs.CountBased, localizedLabelKey: 'count-based' },
    { value: QuantityIs.LengthBased, localizedLabelKey: 'length-based' }];

  createCustomItemViewModel: CreateCustomItemFormModel;
  selectedItemListId: string;
  alive = true;

  isElectricalIndustry = false;
  isEURegion = false;
  isSwissRegion = false;
  customItemForm: FormGroup;
  isFormSubmitted = false;

  materialsList$: Observable<string[]>;
  itemTypesList$: Observable<string[]>;
  manufacturersList$: Observable<string[]>;

  constructor(private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService,
    private applicationSettingsApiService: ApplicationSettingsApiService,
    private formBuilder: FormBuilder,
    private decimalPipe: DecimalPipe
  ) {

    itemManagerFacade.activeArea$.pipe(takeWhile(() => this.alive))
      .subscribe(activeArea => this.selectedItemListId = activeArea?.id || '');

    //Subscribe to the cached form. if no cache is found then return the empty form
    itemManagerFacade.selectCachedCreateCustomItemFormData$.pipe(takeWhile(_ => this.alive))
      .subscribe(formData => {
        this.createCustomItemViewModel = formData || CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        this.customItemForm = this.createFormObject(this.createCustomItemViewModel);
      });

    applicationSettingsApiService.isSwissRegion$.pipe(takeWhile(_ => this.alive)).subscribe(isSwiss => this.isSwissRegion = isSwiss);
    applicationSettingsApiService.isEUContent$.pipe(takeWhile(_ => this.alive)).subscribe(isEU => this.isEURegion = isEU);
    applicationSettingsApiService.companyIndustry$.pipe(takeWhile(_ => this.alive)).subscribe(industry => this.isElectricalIndustry = industry === 'Electrical');

    this.materialsList$ = this.itemManagerFacade.materialsList$.pipe(takeWhile(_ => this.alive));  
    this.itemTypesList$ = this.itemManagerFacade.itemTypesList$.pipe(takeWhile(_ => this.alive));      
    this.manufacturersList$ = this.itemManagerFacade.manufacturersList$.pipe(takeWhile(_ => this.alive));          

    this.itemManagerFacade.loadMaterialsList();
    this.itemManagerFacade.loadItemTypesList();
    this.itemManagerFacade.loadManufacturersList();

  }

  onFormSubmit() {
    this.isFormSubmitted = true;
    this.customItemForm.value.parentId = this.selectedItemListId;
    const { sizeOne, sizeTwo, sizeThree} = this.customItemForm.value;
    this.customItemForm.value.sizes = [sizeOne, sizeTwo, sizeThree]
    this.customItemForm.value.selectedSize = sizeOne;

    //trim white space from the back and front of strings that make up list items
    this.customItemForm.value.material = this.customItemForm.value.material ? this.customItemForm.value.material.trim() : this.customItemForm.value.material;
    this.customItemForm.value.itemType = this.customItemForm.value.itemType ? this.customItemForm.value.itemType.trim() : this.customItemForm.value.itemType;
    this.customItemForm.value.manufacturer = this.customItemForm.value.manufacturer ? this.customItemForm.value.manufacturer.trim() : this.customItemForm.value.manufacturer;

    this.itemManagerFacade.clearForm$.pipe(takeWhile(() => this.alive))
      .subscribe((clearForm) => {
        if (clearForm){
          this.clearForm();
        }
      });
    
    if (this.customItemForm.valid){
      this.itemManagerFacade.createCustomItem(this.customItemForm.value);
    }
  }

  ngOnInit() { }

  closePanel() {
    this.itemManagerFacade.closeCreateCustomItemModal();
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
    this.itemManagerFacade.updateCreateItemFormState(this.customItemForm.value, this.selectedItemListId);
    this.itemManagerFacade.setClearForm(false);
  }

  onOpen() {
    if (this.txtItemDescription) {
      this.txtItemDescription.nativeElement.focus();
    }
  }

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

  //Happens when you change any field on the form.
  public onChange($event) {
    this.itemManagerFacade.updateCreateItemFormState(this.customItemForm.getRawValue(), this.selectedItemListId); // getRawValue includes disabled sizes, .value does not (https://stackoverflow.com/questions/40148102/angular-2-disabled-controls-do-not-get-included-in-the-form-value)
  }

  numericOnly(event: KeyboardEvent) {
    const allowed = ['0','1','2','3','4','5','6','7','8','9','.', ','];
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
        this.price.setValue(this.decimalPipe.transform(value,'1.2-2'));
      }
    }
  }

  public formatLabor(){
    const laborString: string = (this.labor.value || '').replace(/,/g, '');
    let value = Number.parseFloat(laborString);
    if (isNaN(value)) {
      value = null;
    }
    if (value >= 0) {
      this.labor.setValue(value);

      if (!this.labor.errors) {
        this.labor.setValue(this.decimalPipe.transform(value,'1.3-3'));
      }
    }
  }

  public formatPricePer(){
    if (this.pricePer.value < 1) {
      this.pricePer.setValue(1);
    }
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

  

  public createFormObject(viewModel: CreateCustomItemFormModel){
    if(!viewModel)
      return null;

    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      price: [viewModel.price, [Validators.min(0.00), Validators.max(99999.00)]],
      pricePer: viewModel.pricePer,
      labor: [viewModel.labor, [Validators.min(0.00)]],
      sizeOne: viewModel.sizeOne,
      sizeTwo: {value: viewModel.sizeTwo, disabled: !viewModel.sizeOne},
      sizeThree: {value: viewModel.sizeThree, disabled: (!viewModel.sizeTwo || !viewModel.sizeOne) },
      material: viewModel.material,
      itemType: viewModel.itemType,
      manufacturer: viewModel.manufacturer,
      quantityIs: viewModel.quantityIs
    }, {validators: sizeValidator});
  }

  public get description() {
    return this.customItemForm.get('description') || null;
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

    if(!sizeOneControl?.value) {
      sizeTwoControl?.disable();
    }
    else {
      sizeTwoControl?.enable();
    }
    if(!sizeTwoControl?.value || !sizeOneControl?.value) {
      sizeThreeControl?.disable();
    }
    else {
      sizeThreeControl?.enable();
    }
  }

}

