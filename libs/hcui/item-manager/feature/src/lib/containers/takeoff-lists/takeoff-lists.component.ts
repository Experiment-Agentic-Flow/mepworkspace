import { Component, OnInit, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { AreaType, ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable, of } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemManagerStateService } from '../../application-services/item-manager-state.service';
import { take, takeWhile } from 'rxjs/operators';
import { AppSettingsStateService } from '@hcworkspace/application-settings';
import { Customer } from '@hcworkspace/shared/mep-license/data-access';
import { FavoriteViewModel } from 'libs/hcui/item-manager/data-access/src/lib/models/favorite.model';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements ItemManagerChildComponent, OnInit, OnDestroy {
  @ViewChild('ItemManagerModal') modal: DxPopupComponent;

  alive = true;
  companyIndustry = "";
  companyId = "";
  takeoffLists$: Observable<FavoriteViewModel[]> = of([{id:"12345", name: "test", industry: DiscriminatorIndustry.Electrical}]);  //test data until this.itemManagerFacade.takeoffLists$ is reimplemnented
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedItemId$: Observable<string>;
  modalParameters: any;
  industryList = [];

  constructor(
    private translocoService: TranslocoService,
    private itemManagerFacade: ItemManagerFacade,
    private stateService: ItemManagerStateService,
    private appSettingsStateService: AppSettingsStateService,
    ) {
    this.itemManagerFacade.setSelectedArea({ id: '', isItemList: false, type: AreaType.TakeoffLists });
    //this.takeoffLists$ = this.itemManagerFacade.takeoffLists$; needs to be reimplemented
    this.selectedItemId$ = this.itemManagerFacade.selectedItemId$;
    this.stateService.companyIndustry$.pipe(
      takeWhile(()=>this.alive))
      .subscribe((industry) => this.companyIndustry = industry);

    this.appSettingsStateService.selectedCustomer$.pipe(take(1)).subscribe((customer: Customer) => {
      if (customer && customer.accountId) {
        this.companyId = customer.accountId;
      }
    });

    this.populateNavItems();
  }

  ngOnInit() {
    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`region.${industry.toLowerCase()}`);
      this.industryList.push(<any>{ industry: industry, localisedIndustry: localised });
    }

  }

  submitButtonIsEnabled(input: string) {
    if (!input) {
      return false;
    }
    return input.trim().length > 0;
  }

  addItem(itemType) {
    this.modalParameters = null;

    this.modalParameters = {
      action: 'create',
      type: itemType,
      title: this.translocoService.translate('itemManager.createList'),
      name:{
        label: this.translocoService.translate('name'),
        placeholder: this.translocoService.translate('itemManager.namePlaceholder'),
        value: '',
      },
      industry:{
        label: this.translocoService.translate('itemManager.industry'),
        value: { industry: this.companyIndustry, localisedIndustry: this.translocoService.translate('region.' + this.companyIndustry.toLowerCase()) }
      },
      cancel: this.translocoService.translate('cancel'),
      submit: this.translocoService.translate('create'),
      submitButtonIsEnabled: this.submitButtonIsEnabled,
      primaryCallback: this.modalCallback.bind(this),
      secondaryCallback: this.modalHide.bind(this),
      sender: this,
      list$: this.takeoffLists$,
      duplicateNameErrorMessage: this.translocoService.translate('itemManager.takeoffListsDuplicateNameMessage')
    };
  }

  editItem(): void {
    throw new Error('Method not implemented.');
  }

  deleteItem(): void {
    throw new Error('Method not implemented.');
  }

  modalCallback(data) {
    const favorite = this.createFavorite(data.name.value, data.industry.value.industry);
    this.itemManagerFacade.addTakeoffList(favorite);
    this.modal.instance.hide();
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

  onModalHidden(event) {
    this.modalParameters.input = null;
  }

  populateNavItems() {
    let crumbs = [];
    this.itemManagerFacade.setHeader('');
    crumbs.push({
      name: this.translocoService.translate('itemManager.takeoffLists'),
      path: '/mycontent/takeofflists'
    });
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  get takeoffListsTitle() {
    // Using the provided service over the transloco structural directive as the directive appears to be interfering with access to the view child.
    // The TestBed cannot find the list element when the directive is used. Possibly related to: https://github.com/ngneat/transloco/issues/92
    return this.translocoService.translate('itemManager.takeoffLists');
  }

  createFavorite(description, industry) {
    const favorite = new FavoriteViewModel();
    favorite.name = description;
    favorite.industry = DiscriminatorIndustry[industry];
    favorite.companyId = this.companyId;
    return favorite;
  }

  selectTakeOffList(takeOffList: FavoriteViewModel) {
    this.itemManagerFacade.setSelectedItem(takeOffList ? takeOffList.id : undefined);
  }

  clearSelectedItem(): void {
    this.itemManagerFacade.setSelectedItem(undefined);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
