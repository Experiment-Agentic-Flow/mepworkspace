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
import { CreateCustomItemFormModel } from '../../../../../data-access/src/lib/models/create-custom-item-form.model';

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
  isFormSubmitted = false;
  quantityIs: Array<string> = ['Count based', 'Length based'];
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

  constructor(private itemManagerFacade: ItemManagerFacade,
              private translocoService: TranslocoService,
              private applicationSettingsApiService: ApplicationSettingsApiService,
              private formBuilder: FormBuilder) {

    itemManagerFacade.selectedId$.pipe(takeWhile(() => this.alive))
      .subscribe(itemListId => this.selectedItemListId = itemListId);

    //Subscribe to the cached form. if no cache is found then return the empty form
    itemManagerFacade.selectCachedCreateCustomItemFormData$.pipe(takeWhile(_ => this.alive))
      .subscribe(formData => {
        this.createCustomItemViewModel = formData ||  CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        this.customItemForm = this.formBuilder.group({
          description: [this.createCustomItemViewModel.description, [Validators.required, Validators.maxLength(100)]],
          price: [this.createCustomItemViewModel.price, [Validators.min(0), Validators.max(99999)]],
          pricePer: this.createCustomItemViewModel.pricePer,
          labor: this.createCustomItemViewModel.labor,
          quantityPerUnit: this.createCustomItemViewModel.quantityPerUnit,
          sizeOne:this.createCustomItemViewModel.sizeOne,
          sizeTwo: this.createCustomItemViewModel.sizeTwo,
          sizeThree: this.createCustomItemViewModel.sizeThree,
          material: this.createCustomItemViewModel.material,
          itemType: this.createCustomItemViewModel.itemType,
          manufacturer: this.createCustomItemViewModel.manufacturer,
          quantityIs: this.createCustomItemViewModel.quantityIs
        });
      });

    applicationSettingsApiService.isSwissRegion$.pipe(takeWhile(_=> this.alive)).subscribe(isSwiss => this.isSwissRegion = isSwiss);
    applicationSettingsApiService.isEUContent$.pipe(takeWhile(_=> this.alive)).subscribe(isEU => this.isEURegion = isEU);
    applicationSettingsApiService.companyIndustry$.pipe(takeWhile(_=> this.alive)).subscribe(industry => this.isElectricalIndustry = industry === 'Electrical');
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
    this.customItemForm.reset();
    this.txtItemDescription.nativeElement.focus();
  }

  clearDescription($event) {
    this.isFormSubmitted = false;
    this.txtItemDescription.nativeElement.value = "";
    this.createCustomItemViewModel.description = "";
  }

  getClearIsVisible() {
    if(!this.txtItemDescription)
      return false;

    return this.txtItemDescription.nativeElement.value.length > 0;
  }

  onOpen() {
    this.txtItemDescription.nativeElement.focus();
  }

  private static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      price: null,
      pricePer: "1",
      labor: null,
      quantityPerUnit: null,
      sizeOne:'',
      sizeTwo: '',
      sizeThree: '',
      material: '',
      itemType: '',
      manufacturer: '',
      quantityIs: null
    };
  }

  //Happens when you change any field on the form.
  public onChange($event) {
    if($event.target.id === "txtItemDescription") {
      this.isFormSubmitted = false;
    }

    this.itemManagerFacade.updateCreateItemFormState(this.customItemForm.value, this.selectedItemListId);
  }

  public get description() {
    return this.customItemForm.get('description') || null;
  }
}

