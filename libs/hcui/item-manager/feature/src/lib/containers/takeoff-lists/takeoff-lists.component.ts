import { Component, OnInit, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { AreaType, ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable, of } from 'rxjs';
import { TakeoffList } from '@hcworkspace/hcui/item-manager/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { FavouritesGridConfigFactory } from './configuration/favourites-grid-config-factory';
import { StateService } from '../../application-services/state.service';
import { delay, takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements ItemManagerChildComponent, OnInit, OnDestroy {
  @ViewChild('ItemManagerModal') modal: DxPopupComponent;

  alive = true;
  companyIndustry = "";
  favouriteLists$: Observable<TakeoffList[]>;
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedItemId$: Observable<string>;
  modalParameters: any;
  industryList = [];
  gridOptions: MEPGridOptions;
  isAlive = true;
  hasFavourites = false;
  isDataLoaded = false;

  constructor(
    private translocoService: TranslocoService, 
    private itemManagerFacade: ItemManagerFacade,
    private favouritesGridConfigFactory: FavouritesGridConfigFactory,
    private stateService: StateService
    ) {
    this.itemManagerFacade.setSelectedArea({ id: '', isItemList: false, type: AreaType.TakeoffLists });
    this.itemManagerFacade.loadTakeoffLists();
    this.favouriteLists$ = this.itemManagerFacade.takeoffLists$.pipe(takeWhile(() => this.isAlive));
   
    
    
    this.selectedItemId$ = this.itemManagerFacade.selectedItemId$;
    this.stateService.companyIndustry$.pipe(
      takeWhile(()=>this.alive))
      .subscribe((industry) => this.companyIndustry = industry);
    this.populateNavItems();
    
    this.gridOptions = this.favouritesGridConfigFactory.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
  }

  ngOnInit() {
    for (const industry in DiscriminatorIndustry) {
      const localised = this.translocoService.translate(`region.${industry.toLowerCase()}`);
      this.industryList.push(<any>{ industry: industry, localisedIndustry: localised });
    }

    //added delay to test busy spinner
    this.favouriteLists$.pipe(
      takeWhile(() => this.isAlive),
      delay(1000)).subscribe((list) => {
      this.hasFavourites =  list?.length > 0;

      //set the industry based on the localised value
      list.forEach((item) => {
        item.industry = this.translocoService.translate(`region.${item.industry.toLowerCase()}`);        
      });

      this.gridOptions.dataSource = list;
      this.isDataLoaded = true;
    });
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
      list$: this.favouriteLists$,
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
    this.itemManagerFacade.addTakeoffList(data.input);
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

  selectTakeOffList(takeOffList: TakeoffList) {
    this.itemManagerFacade.setSelectedItem(takeOffList ? takeOffList.id : undefined);
  }

  clearSelectedItem(): void {
    this.itemManagerFacade.setSelectedItem(undefined);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
