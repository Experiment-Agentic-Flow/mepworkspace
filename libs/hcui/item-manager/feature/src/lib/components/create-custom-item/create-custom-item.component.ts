import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile} from 'rxjs/operators';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { CreateCustomItemFormModel, QuantityIs } from '../../../../../data-access/src/lib/models/create-custom-item-form.model';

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
  quantityIs: Array<QuantityIs> = [QuantityIs.CountBased, QuantityIs.LengthBased];
  isFormSubmitted = false;
  createCustomItemViewModel: CreateCustomItemFormModel;
  selectedItemListId: string;
  alive = true;

  isElectricalIndustry = false;
  isEURegion = false;
  isSwissRegion = false;
  customItemForm: FormGroup;

  onFormSubmit($event) {
    this.isFormSubmitted = true;
    //Todo: Implement the Create functionality here
  }

  ngOnInit() {}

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
    this.txtItemDescription.nativeElement.focus();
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
      quantityPerUnit: null,
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      material: '',
      itemType: '',
      manufacturer: '',
      quantityIs: QuantityIs.CountBased
    };
  }

  //Happens when you change any field on the form.
  public onChange($event) {
    this.itemManagerFacade.updateCreateItemFormState(this.customItemForm.value, this.selectedItemListId);
  }

  public get description() {
    return this.customItemForm.get('description') || null;
  }

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService,
    private applicationSettingsApiService: ApplicationSettingsApiService,
    private formBuilder: FormBuilder,
    private decimalPipe: DecimalPipe
    ) {
      itemManagerFacade.selectedId$
        .pipe(takeWhile(() => this.alive))
        .subscribe(itemListId => (this.selectedItemListId = itemListId));

      //Subscribe to the cached form. if no cache is found then return the empty form
      itemManagerFacade.selectCachedCreateCustomItemFormData$.pipe(takeWhile(_ => this.alive)).subscribe(formData => {
        this.createCustomItemViewModel = formData || CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        this.customItemForm = this.createFormObject(this.createCustomItemViewModel);
      });

      applicationSettingsApiService.isSwissRegion$
        .pipe(takeWhile(_ => this.alive))
        .subscribe(isSwiss => (this.isSwissRegion = isSwiss));
      applicationSettingsApiService.isEUContent$
        .pipe(takeWhile(_ => this.alive))
        .subscribe(isEU => (this.isEURegion = isEU));
      applicationSettingsApiService.companyIndustry$
        .pipe(takeWhile(_ => this.alive))
        .subscribe(industry => (this.isElectricalIndustry = industry === 'Electrical'));
    }

  public createFormObject(viewModel: CreateCustomItemFormModel) {
    if(!viewModel)
      return null;
    
    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      price: [viewModel.price, [Validators.required, Validators.min(0.0), Validators.max(99999.0)]],
      pricePer: viewModel.pricePer,
      labor: [viewModel.labor, [Validators.required, Validators.min(0.0)]],
      quantityPerUnit: viewModel.quantityPerUnit,
      sizeOne: viewModel.sizeOne,
      sizeTwo: viewModel.sizeTwo,
      sizeThree: viewModel.sizeThree,
      material: viewModel.material,
      itemType: viewModel.itemType,
      manufacturer: viewModel.manufacturer,
      quantityIs: viewModel.quantityIs
    });
  }
}

