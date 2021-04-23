import { Component, OnInit, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { AreaType, ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable, of } from 'rxjs';
import { TakeoffList } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { FavouritesGridConfigFactory } from './configuration/favourites-grid-config-factory';
import { StateService } from '../../application-services/state.service';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsComponent implements ItemManagerChildComponent, OnInit, OnDestroy {
  @ViewChild('ItemManagerModal') modal: DxPopupComponent;
  takeoffLists$: Observable<TakeoffList[]>;
  itemSelected: EventEmitter<any> = new EventEmitter();
  selectedItemId$: Observable<string>;
  modalParameters: any;
  gridOptions: MEPGridOptions;
  isAlive = true;
  hasFavourites = false;

  constructor(
    private translocoService: TranslocoService, 
    private itemManagerFacade: ItemManagerFacade,
    private favouritesGridConfigFactory: FavouritesGridConfigFactory,
    private stateService: StateService
    ) {
    this.itemManagerFacade.setSelectedArea({ id: '', isItemList: false, type: AreaType.TakeoffLists });
    this.takeoffLists$ = of([<any>{ id: "1234", name: "Neils favourite list but want to see if truncate will work, but its quite a large column so will need to write even more words", industry: "Electrical", createdBy: "Neil Clayton", lastModified: "23/04/2021" }]);
    
    //this.itemManagerFacade.takeoffLists$.pipe(takeWhile(() => this.isAlive));
   
    
    
    this.selectedItemId$ = this.itemManagerFacade.selectedItemId$;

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
    this.takeoffLists$.pipe(takeWhile(() => this.isAlive)).subscribe((list) => {
      this.hasFavourites =  list?.length > 0;
      this.gridOptions.dataSource = list;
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
      title: this.translocoService.translate('itemManager.addNewTakeoffList'),
      label: this.translocoService.translate('itemManager.takeoffListName'),
      placeholder: this.translocoService.translate('itemManager.takeoffListName'),
      cancel: this.translocoService.translate('cancel'),
      submit: this.translocoService.translate('itemManager.addTakeoffList'),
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
