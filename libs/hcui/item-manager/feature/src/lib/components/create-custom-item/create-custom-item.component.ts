import {AfterViewInit, ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit, Renderer2} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { CreateCustomItemFormModel } from '../../../../../data-access/src/lib/models/create-custom-item-form.model';

@Component({
  selector: 'mep-create-custom-item',
  templateUrl: './create-custom-item.component.html',
  styleUrls: ['./create-custom-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateCustomItemComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() canOpenModal: boolean;
  isChanged = false;
  quantityIs: Array<string> = ['Count based', 'Length based'];
  createCustomItemViewModel: CreateCustomItemFormModel;
  selectedItemListId: string;
  buttonText = "Create Item";
  alive = true;

  isElectricalIndustry = false;
  isEURegion = false;
  isSwissRegion = false;
  customItemForm: FormGroup;

  onFormSubmit($event) {
    //Todo: Implement the Create functionality here
  }

  constructor(private itemManagerFacade: ItemManagerFacade,
              private translocoService: TranslocoService,
              private applicationSettingsApiService: ApplicationSettingsApiService,
              private formBuilder: FormBuilder,
              private renderer: Renderer2) {



    itemManagerFacade.selectedId$.pipe(takeWhile(() => this.alive)).subscribe(itemListId => this.selectedItemListId = itemListId);

    //Subscribe to the cached form. if no cache is found then return the empty form
    itemManagerFacade.selectCachedCreateCustomItemFormData$.pipe(takeWhile(_ => this.alive))
      .subscribe(formData => {
        this.createCustomItemViewModel = formData ||  CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
        this.customItemForm = this.formBuilder.group({
          description: [this.createCustomItemViewModel.description, [Validators.required, Validators.maxLength(100)]],
          price: [this.createCustomItemViewModel.price, [Validators.min(0), Validators.max(99999)]],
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

  ngAfterViewInit(): void {
  // this.customItemForm.valueChanges.subscribe(x => console.log('value:', x, 'form: ', this.customItemForm));
  // this.customItemForm.statusChanges.subscribe(y => console.log('status: ', y, 'Errors: ', this.customItemForm.errors));

  }

  ngOnInit() {
    return this.formBuilder.group({
      description: '',
      price: null,
      labor: null,
      quantityPerUnit: null,
      sizeOne:'',
      sizeTwo: '',
      sizeThree: '',
      material: '',
      itemType: '',
      manufacturer: '',
      quantityIs: null
    });
  }

  closePanel() {
    this.itemManagerFacade.closeCreateCustomItemModal();
  }

  public ngOnDestroy(): void{
    this.alive = false;

    //Nope, don't do this. We need the modal to remain open if the user navigates away and the comes back
    //this.itemManagerFacade.closeCreateCustomItemModal(); //close on navigate elsewhere  if open ?
  }

  public formUpdate($event: any){
    //this will preserve the the form in the store for the selected item list.
    this.itemManagerFacade.updateCreateItemFormState(this.createCustomItemViewModel, this.selectedItemListId);
  }

  clearForm(){
    this.createCustomItemViewModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
  }

  onOpen() {
    const elem = this.renderer.selectRootElement('#txtItemDescription');
    console.log(elem);
    elem.focus();
  }

  private static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      price: null,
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
}

