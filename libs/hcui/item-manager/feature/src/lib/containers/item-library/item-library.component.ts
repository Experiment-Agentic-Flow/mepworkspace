import { Component, OnInit, ViewChild, EventEmitter, OnDestroy } from '@angular/core';
import { Observable, of } from 'rxjs';
import { dxButtonOptions } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { ItemManagerObject, Origin, initFolderInfo } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Router, ActivatedRoute } from '@angular/router';
import { takeWhile, distinctUntilChanged, filter } from 'rxjs/operators';
import * as _ from 'lodash';
import { DxPopupComponent } from 'devextreme-angular';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { ActiveArea } from '@hcworkspace/hcui/item-manager/data-access';

@Component({
  selector: 'mep-item-library',
  templateUrl: './item-library.component.html',
  styleUrls: ['./item-library.component.scss']
})
export class ItemLibraryComponent implements OnInit, OnDestroy, ItemManagerChildComponent {
  @ViewChild("ItemLibraryModal") modal: DxPopupComponent;

  itemSelected: EventEmitter<any> = new EventEmitter();
  activeElement$ : Observable<string>;
  activeArea: ActiveArea;
  alive = true;
  activeElement: string;
  activeElementUpdated: boolean;
  isBenignClick: boolean; // clicks that are "OK" that should not deactive items, folders, modals (like when click delete button etc)
  isWindowClick: boolean; // track clicks that should trigger deactivate items, folders, modals, etc
  currentFolderId: string;
  hasNewElement = false;
  modalParameters: any;
  isLoadingDone: boolean = false;

  childFolders: ItemManagerObject[];
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  folderIdFromRoute: string = null;
  listIdFromRoute: string = null;
  region: string;
  currentFolderInfo$: Observable<ItemManagerObject>;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private regionService: MepFeatureApi,
    private route: ActivatedRoute) {

      this.activeElement$ = this.itemManagerFacade.selectedItemId$;
      this.activeArea = {id:'', isItemList: false, type: AreaType.ItemLibrary }
      this.itemManagerFacade.setSelectedArea(this.activeArea);
      this.currentFolderInfo$ = this.itemManagerFacade.currentFolderInfo$
      .pipe(takeWhile( () => this.alive),
      distinctUntilChanged((previous, current) => {
        return previous.parentFolders === current.parentFolders &&
          previous.isItemList === current.isItemList &&
          previous.name === current.name && previous.childFolders === current.childFolders &&
          previous.id === current.id
        }));
  }

  ngOnInit() {

    this.currentFolderInfo$
    .pipe(
      // Initial subscribe here briefly loads empty/initial data for the curent folder. Filter prevents brief display of "no items" view.
      filter(folderData => !(_.isEqual(folderData, initFolderInfo))),
      takeWhile(() => this.alive)
    )
    .subscribe((folderData) => {
      this.currentFolderId = folderData.id;
      this.populateChildFolders(folderData.childFolders);
      this.populateNavItems(folderData);
    });


     this.regionService.region$
      .pipe(takeWhile( () => this.alive))
      .subscribe(region => {
      this.region = region;
    });

    this.route.paramMap.subscribe(pMap => {
      this.folderIdFromRoute = pMap.get('folderId'); // folderId will be null if at /lists/ or empty string if at root
      this.listIdFromRoute = pMap.get('listId');  // listId will be null if we are looking for item list

      if (this.folderIdFromRoute != null && this.folderIdFromRoute != "") {
        this.itemManagerFacade.loadFolder(this.folderIdFromRoute, Origin.ItemManager, this.region);
      }
      else if (this.listIdFromRoute != null && this.listIdFromRoute != "") {
        this.itemManagerFacade.loadFolder(this.listIdFromRoute, Origin.ItemManager, this.region);
      }
      else {
        this.itemManagerFacade.loadFolder("", Origin.ItemManager, this.region);
      }
    });

    window.addEventListener("click", this.handleWindowClick)
  }


  ngAfterViewInit(): void {

  }

  ngOnDestroy() {
    this.alive = false;
    window.removeEventListener("click", this.handleWindowClick);
  }

  handleWindowClick = (event) => {
    if (this.modal && !this.modal.visible && !this.isCustomModalVisible()) {
      this.isWindowClick = true;
      this.resetActiveElement();
    }
    event.stopPropagation();
  };

  isCustomModalVisible = () => !!document.querySelector('.dx-overlay-wrapper');

  populateNavItems(folderInfo: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(folderInfo.isItemList ? folderInfo.name : "");
    for (let i = folderInfo.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: folderInfo.parentFolders[i].name,
        path:
          i == folderInfo.parentFolders.length - 1
            ? '/itemmanager/'
            : '/itemmanager/' + folderInfo.parentFolders[i].id // Path to root uses base path instead of id path
      });
    }

    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  populateChildFolders(childFolders: ItemManagerObject[]) {
    this.childFolders = _.cloneDeep(childFolders);

    // Determine the folders vs item lists
    this.folders = this.childFolders.filter(folder => !folder.isItemList);
    if (this.folders) {
      this.folders.sort((a, b) => (a.sortOrder > b.sortOrder) ? 1 : -1);
    }

    this.itemLists = this.childFolders.filter(itemList => itemList.isItemList);
    if (this.itemLists) {
      this.itemLists.sort((a, b) => (a.sortOrder > b.sortOrder) ? 1 : -1);
    }

    // Look for a newly created item and set it to active
    let tmpFolder = this.childFolders.find(folder => {
      let tmpIdentifier = folder.name + folder.sortOrder;
      return tmpIdentifier == this.createdItemIdentifier;
    });

    if (tmpFolder && tmpFolder.id) {
      this.setHasNewElement(true);
      this.setActiveElement(tmpFolder.id, false);
    }
    else {
      this.setHasNewElement(false);
    }

    this.isLoadingDone = true;
  }

  setHasNewElement(hasNewElement: boolean) {
    this.hasNewElement = hasNewElement;
  }

  setActiveElement(id: string, isClick: boolean = true) {
    if (this.isWindowClick) {
      this.isBenignClick = true;
    }

    // Checks if this id exists in folders or itemLists
    if ((this.childFolders || []).filter(item => item.id === id).length === 0) {
      this.activeElement = undefined;
      this.itemSelected.emit(this.activeElement);
      return;
    }

    if (isClick) {
      // Activated by directly clicking the folder or item list
      if (this.activeElement === id) {
        if (this.getActiveElementType() === "folder") {
          this.resetActiveElement(true);
          this.router.navigate(['/itemmanager/', id]);
          return;
        }
        if (this.getActiveElementType() === "itemList") {
          this.resetActiveElement(true);
          this.itemManagerFacade.setSelectedArea({id: id, isItemList: true, type: AreaType.ItemLists });
          this.router.navigate(['/itemmanager/lists', id]);
          return;
        }
      }

      this.activeElementUpdated = true;
    }
    else {
      // Auto-activated after newly created folder or item list
      this.createdItemIdentifier = "";
    }

    this.activeElement = id;
    this.itemManagerFacade.setSelectedItem(id);
    this.itemSelected.emit(this.activeElement);
  }

  resetActiveElement(force: boolean = false) {
    this.isWindowClick = false;

    if (force || !this.activeElementUpdated && !this.isBenignClick) {
      this.activeElement = undefined;
      this.itemManagerFacade.setSelectedItem(undefined);
    }
    this.activeElementUpdated = false;
    this.isBenignClick = false;

    this.itemSelected.emit(this.activeElement);
  }

  getActiveElementName() {
    if (!this.activeElement)
      return null;

    return (this.childFolders || []).filter(item => item.id === this.activeElement)[0].name;
  }

  getActiveElementSortOrder() {
    if (!this.activeElement)
      return null;

    return (this.childFolders || []).filter(item => item.id === this.activeElement)[0].sortOrder;
  }

  getActiveElementType() {
    if (!this.activeElement)
      return null;

    if (this.folders.filter(item => item.id === this.activeElement).length !== 0)
      return "folder";
    else if (this.itemLists.filter(item => item.id === this.activeElement).length !== 0)
      return "itemList";
    else
      return null;
  }

  onModalHidden(event) {
    this.modalParameters.input = null;
  }

  upsert(itemType, name, isEdit: boolean = false) {
    let itemManagerObject = new ItemManagerObject(this.region);

    itemManagerObject = { ...itemManagerObject, name: name.trim() }

    if (this.activeElement && isEdit) {
      itemManagerObject.id = this.activeElement;
      this.editedItemIdentifier = itemManagerObject.id;
    }

    itemManagerObject.isItemList = itemType === 'itemList';

    if (!itemManagerObject.id) {
      itemManagerObject.sortOrder = 1;

      if (itemManagerObject.isItemList && this.itemLists) {
        itemManagerObject.sortOrder = this.itemLists.length + 1;
      }
      else if (!itemManagerObject.isItemList && this.folders) {
        itemManagerObject.sortOrder = this.folders.length + 1;
      }
    }
    else {
      itemManagerObject.sortOrder = this.getActiveElementSortOrder();
    }

    itemManagerObject.parentId = this.currentFolderId;

    if (isEdit) {
      this.itemManagerFacade.editFolder(itemManagerObject);
    }
    else {
      this.createdItemIdentifier = itemManagerObject.name + itemManagerObject.sortOrder;
      this.itemManagerFacade.saveFolder(itemManagerObject);
    }
  }

  submitButtonIsEnabled(input: string) {
    if (!input) {
      return false;
    }
    return input.trim().length > 0;
  }

  modalCallback(data) {
    this.upsert(data.type, data.input, data.action == "edit");
    this.modal.instance.hide();
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

  addItem(itemType) {
    this.modalParameters = null;
    this.isBenignClick = true;
    if (itemType === "folder") {
      this.modalParameters = {
        action: "create",
        type: itemType,
        title: this.translocoService.translate("itemManager.addNewFolder"),
        label: this.translocoService.translate("itemManager.folderName"),
        placeholder: this.translocoService.translate("itemManager.folderName"),
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.addFolder"),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.folders),
        duplicateNameErrorMessage: this.translocoService.translate("itemManager.folderDuplicateNameMessage")
      };

    }
    else if (itemType === "itemList") {
      this.modalParameters = {
        action: "create",
        type: itemType,
        title: this.translocoService.translate("itemManager.addNewItemList"),
        label: this.translocoService.translate("itemManager.itemListName"),
        placeholder: this.translocoService.translate("itemManager.itemListName"),
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.addItemList"),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.itemLists),
        duplicateNameErrorMessage: this.translocoService.translate("itemManager.itemListDuplicateNameMessage")
      };
    }
    else
      return;
  }

  editItem() {
    const itemType = this.getActiveElementType();
    this.modalParameters = null;
    this.isBenignClick = true;
    let elementName = this.getActiveElementName();
    if (itemType === "folder") {
      this.modalParameters = {
        action: "edit",
        type: itemType,
        title: this.translocoService.translate("itemManager.editFolderName"),
        label: this.translocoService.translate("itemManager.folderName"),
        input: elementName,
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.editFolder"),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.folders),
        duplicateNameErrorMessage: this.translocoService.translate("itemManager.folderDuplicateNameMessage")
      };

    }
    else if (itemType === "itemList") {
      this.modalParameters = {
        action: "edit",
        type: itemType,
        title: this.translocoService.translate("itemManager.editItemListName"),
        label: this.translocoService.translate("itemManager.itemListName"),
        input: elementName,
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.editItemList"),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.itemLists),
        duplicateNameErrorMessage: this.translocoService.translate("itemManager.itemListDuplicateNameMessage")
      };
    }
    else
      return;
  }

  deleteItem() {
    this.isBenignClick = true;
    const itemType = this.getActiveElementType();
    let elementName = this.getActiveElementName();
    const result = this.showDeleteConfirmationDialog(itemType, elementName);
    if (result) {
      result.show().then((dialogResult: any) =>{
        if (dialogResult) {
          this.itemManagerFacade.deleteFolder();
        }
      });
    }
  }

  showDeleteConfirmationDialog(itemType: string , folderName: string) {
    let title, message, confirmButtonLabel, cancelButtonLabel;
    switch (itemType) {
      case 'folder':{
        title = this.translocoService.translate('itemManager.deleteFolderDialog.title');
        message = this.translocoService.translate('itemManager.deleteFolderDialog.message', { folderName });
        cancelButtonLabel = this.translocoService.translate('itemManager.deleteFolderDialog.cancelButton');
        confirmButtonLabel = this.translocoService.translate('itemManager.deleteFolderDialog.confirmButton');
        break;
      }
      case 'itemList': {
        title = this.translocoService.translate('itemManager.deleteItemListDialog.title');
        message = this.translocoService.translate('itemManager.deleteItemListDialog.message', { itemListName: folderName });
        cancelButtonLabel = this.translocoService.translate('itemManager.deleteItemListDialog.cancelButton');
        confirmButtonLabel = this.translocoService.translate('itemManager.deleteItemListDialog.confirmButton');
        break;
      }
      default:
        return;
    }

    return custom({
      title,
      messageHtml: message,
      buttons: [
        <dxButtonOptions>{
          text: cancelButtonLabel,
          elementAttr: { class: 'modal-cancel-button' },
          onClick: e =>  false
        },
        <dxButtonOptions>{
          text: confirmButtonLabel,
          elementAttr: { class: 'modal-delete-button' },
          onClick: e => true
        }
      ],
      showTitle: true
    });

  }

  clearSelectedItem() {
    this.resetActiveElement(true);
  }
}
