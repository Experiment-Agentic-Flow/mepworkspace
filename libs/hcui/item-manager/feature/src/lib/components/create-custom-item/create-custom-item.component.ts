import { AfterViewInit, ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { ApplicationSettingsApiService } from '../../../../../../../../apps/hcui/src/app/module-services/application-settings-state.service';
import { CreateCustomItemModel } from '../../../../../data-access/src/lib/models/create-custom-item.model';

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
  createCustomItemViewModel: CreateCustomItemModel = CreateCustomItemComponent.getEmptyCreateCustomItemViewModel();
  selectedItemListId: string;
  buttonText = "Create Item";
  alive = true;

  isElectricalIndustry = false;
  isEURegion = false;
  isSwissRegion = false;

  onFormSubmit($event) {
    //Todo: Implement the Create functionality here
  }

  constructor(private itemManagerFacade: ItemManagerFacade,
              private translocoService: TranslocoService,
              private applicationSettingsApiService: ApplicationSettingsApiService) {
    itemManagerFacade.selectedId$.subscribe(itemListId => this.selectedItemListId = itemListId);
    itemManagerFacade.selectCachedCreateCustomItemFormData$.pipe(takeWhile(_ => this.alive))
      .subscribe(formData => {
        console.log(formData);
        if (formData) {
          this.createCustomItemViewModel = formData
        }
      });
    applicationSettingsApiService.isSwissRegion$.pipe(takeWhile(_=> this.alive)).subscribe(isSwiss => this.isSwissRegion = isSwiss);
    applicationSettingsApiService.isEUContent$.pipe(takeWhile(_=> this.alive)).subscribe(isEU => this.isEURegion = isEU);
    applicationSettingsApiService.companyIndustry$.pipe(takeWhile(_=> this.alive))
        .subscribe(industry => this.isElectricalIndustry = industry === 'Electrical');
  }

  ngAfterViewInit(): void {
  console.log('EU?: ', this.isEURegion);
  console.log('isElectrical: ', this.isElectricalIndustry);
  }

  ngOnInit() {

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

  private static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemModel>{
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

