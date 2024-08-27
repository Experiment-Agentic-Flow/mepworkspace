import { Component, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ActiveArea,
  AreaType,
  ItemManagerFacade,
  ItemManagerObject,
  Origin,
  initFolderInfo,
} from '@hcworkspace/hcui/item-manager/data-access';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { dxButtonOptions } from 'devextreme/ui/button';
import { custom } from 'devextreme/ui/dialog';
import { cloneDeep, isEqual } from 'lodash';
import { Observable, of } from 'rxjs';
import { distinctUntilChanged, filter, takeWhile } from 'rxjs/operators';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';

@Component({
  selector: 'mep-item-library',
  templateUrl: './item-library.component.html',
  styleUrls: ['./item-library.component.scss'],
})
export class ItemLibraryComponent implements OnInit, OnDestroy, ItemManagerChildComponent {
  @ViewChild('ItemLibraryModal') modal: DxPopupComponent;

  itemSelected: EventEmitter<any> = new EventEmitter();
  activeElement$: Observable<string>;
  activeArea: ActiveArea;
  alive = true;
  activeElement: string;
  activeElementUpdated: boolean;
  isBenignClick: boolean; // clicks that are "OK" that should not deactive items, folders, modals (like when click delete button etc)
  isWindowClick: boolean; // track clicks that should trigger deactivate items, folders, modals, etc
  currentFolderId: string;
  hasNewElement = false;
  modalParameters: any;
  isDataLoaded = false;

  childFolders: ItemManagerObject[];
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  region: string;
  currentFolderInfo$: Observable<ItemManagerObject>;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private applicationSettingsApi: ApplicationSettingsApi,
    private route: ActivatedRoute
  ) {
    this.itemManagerFacade.resetFolderState();
    this.activeElement$ = this.itemManagerFacade.selectedItemId$;
    this.activeArea = { id: '', isItemList: false, type: AreaType.ItemLibrary };
    this.currentFolderInfo$ = this.itemManagerFacade.currentFolderInfo$.pipe(
      takeWhile(() => this.alive),
      distinctUntilChanged((previous, current) => {
        return (
          previous.parentFolders === current.parentFolders &&
          previous.isItemList === current.isItemList &&
          previous.name === current.name &&
          previous.childFolders === current.childFolders &&
          previous.id === current.id
        );
      })
    );
  }

  dialogFns: DialogFnsType = { alert, custom };

  ngOnInit() {
    this.isDataLoaded = false;
    this.currentFolderInfo$
      .pipe(
        // TODO: consider changing the pattern here to subscribe to a folderLoaded$ selector similar to how done in item list
        // Initial subscribe here briefly loads empty/initial data for the curent folder. Filter prevents brief display of "no items" view.
        filter((folderData) => !isEqual(folderData, initFolderInfo)),
        takeWhile(() => this.alive)
      )
      .subscribe((folderData) => {
        this.currentFolderId = folderData.id;
        this.populateChildFolders(folderData.childFolders);
        this.populateNavItems(folderData);
      });

    this.region = this.applicationSettingsApi.region();

    this.route.paramMap.subscribe((pMap) => {
      const folderId = pMap.get('folderId') || '';
      this.itemManagerFacade.loadFolder(folderId, Origin.ItemManager, this.region);
    });

    window.addEventListener('click', this.handleWindowClick);
    window.addEventListener('selectstart', this.preventTextSelection);
  }

  ngOnDestroy() {
    // for some reason the reset not running when navigating away from /mycontent to /estimates so we run it in constructor as well
    this.itemManagerFacade.resetFolderState();
    this.alive = false;
    window.removeEventListener('click', this.handleWindowClick);
    window.removeEventListener('selectstart', this.preventTextSelection);
  }

  handleWindowClick = (event) => {
    if (this.modal && !this.modal.visible && !this.isCustomModalVisible()) {
      this.isWindowClick = true;
      this.resetActiveElement();
    }
    event.stopPropagation();
  };

  preventTextSelection = (event) => {
    if (event && event.target && event.target.className) {
      const preventedClasses = ['list-image-container', 'list-image', 'list-item', 'list-text', 'folder-text'];
      for (const className of preventedClasses) {
        if (event.target.className.includes(className)) {
          event.stopImmediatePropagation();
          event.preventDefault();
          break;
        }
      }
    }
  };

  isCustomModalVisible = () => !!document.querySelector('.dx-overlay-wrapper');

  populateNavItems(folderInfo: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(folderInfo.isItemList ? folderInfo.name : '');
    for (let i = folderInfo.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: folderInfo.parentFolders[i].name,
        path:
          i == folderInfo.parentFolders.length - 1
            ? '/mycontent/item-library/'
            : '/mycontent/item-library/folders/' + folderInfo.parentFolders[i].id, // Path to root uses base path instead of id path
      });
    }

    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  populateChildFolders(childFolders: ItemManagerObject[]) {
    this.childFolders = cloneDeep(childFolders);

    // Determine the folders vs item lists
    this.folders = this.childFolders.filter((folder) => !folder.isItemList);
    if (this.folders) {
      this.folders.sort((a, b) => (a.sortOrder > b.sortOrder ? 1 : -1));
    }

    this.itemLists = this.childFolders.filter((itemList) => itemList.isItemList);
    if (this.itemLists) {
      this.itemLists.sort((a, b) => (a.sortOrder > b.sortOrder ? 1 : -1));
    }

    // Look for a newly created item and set it to active
    let tmpFolder = this.childFolders.find((folder) => {
      let tmpIdentifier = folder.name + folder.sortOrder;
      return tmpIdentifier == this.createdItemIdentifier;
    });

    if (tmpFolder && tmpFolder.id) {
      this.setHasNewElement(true);
      this.setActiveElement(tmpFolder.id, false);
    } else {
      this.setHasNewElement(false);
    }

    this.isDataLoaded = true;
  }

  setHasNewElement(hasNewElement: boolean) {
    this.hasNewElement = hasNewElement;
  }

  navigateToChild(id: string) {
    // Activated by double-clicking the folder or item list
    if (this.getActiveElementType() === 'folder') {
      this.resetActiveElement(true);
      this.router.navigate(['/mycontent/item-library/folders/', id]);
      return;
    }
    if (this.getActiveElementType() === 'itemList') {
      this.resetActiveElement(true);
      this.activeArea = { id: id, isItemList: true, type: AreaType.ItemLists };
      this.router.navigate(['/mycontent/item-library/lists', id]);
      return;
    }
  }

  setActiveElement(id: string, isClick: boolean = true) {
    if (this.isWindowClick) {
      this.isBenignClick = true;
    }

    // Checks if this id exists in folders or itemLists
    if ((this.childFolders || []).filter((item) => item.id === id).length === 0) {
      this.activeElement = undefined;
      this.itemSelected.emit(this.activeElement);
      return;
    }

    if (isClick) {
      this.activeElementUpdated = true;
    } else {
      // Auto-activated after newly created folder or item list
      this.createdItemIdentifier = '';
    }

    this.activeElement = id;
    this.itemManagerFacade.setSelectedItem(id);
    this.itemSelected.emit(this.activeElement);
  }

  resetActiveElement(force: boolean = false) {
    this.isWindowClick = false;

    if (force || (!this.activeElementUpdated && !this.isBenignClick)) {
      this.activeElement = undefined;
      this.itemManagerFacade.setSelectedItem(undefined);
    }
    this.activeElementUpdated = false;
    this.isBenignClick = false;

    this.itemSelected.emit(this.activeElement);
  }

  getActiveElementName() {
    if (!this.activeElement) return null;

    return (this.childFolders || []).filter((item) => item.id === this.activeElement)[0].name;
  }

  getActiveElementSortOrder() {
    if (!this.activeElement) return null;

    return (this.childFolders || []).filter((item) => item.id === this.activeElement)[0].sortOrder;
  }

  getActiveElementType() {
    if (!this.activeElement) return null;

    if (this.folders.filter((item) => item.id === this.activeElement).length !== 0) return 'folder';
    else if (this.itemLists.filter((item) => item.id === this.activeElement).length !== 0) return 'itemList';
    else return null;
  }

  onModalHidden(event) {
    this.modalParameters.input = null;
  }

  upsert(itemType, name, isEdit: boolean = false) {
    let itemManagerObject = new ItemManagerObject(this.region);

    itemManagerObject = { ...itemManagerObject, name: name.trim() };

    if (this.activeElement && isEdit) {
      itemManagerObject.id = this.activeElement;
      this.editedItemIdentifier = itemManagerObject.id;
    }

    itemManagerObject.isItemList = itemType === 'itemList';

    if (!itemManagerObject.id) {
      itemManagerObject.sortOrder = 1;

      if (itemManagerObject.isItemList && this.itemLists) {
        itemManagerObject.sortOrder = this.itemLists.length + 1;
      } else if (!itemManagerObject.isItemList && this.folders) {
        itemManagerObject.sortOrder = this.folders.length + 1;
      }
    } else {
      itemManagerObject.sortOrder = this.getActiveElementSortOrder();
    }

    itemManagerObject.parentId = this.currentFolderId;

    if (isEdit) {
      this.itemManagerFacade.editFolder(itemManagerObject);
    } else {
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
    this.upsert(data.type, data.input, data.action == 'edit');
    this.modal.instance.hide();
  }

  modalHide(data) {
    this.modal.instance.hide();
  }

  addItem(itemType) {
    this.modalParameters = null;
    this.isBenignClick = true;
    if (itemType === 'folder') {
      this.modalParameters = {
        action: 'create',
        type: itemType,
        title: this.translocoService.translate('itemManagerFeature.itemManager.addNewFolder'),
        label: this.translocoService.translate('itemManagerFeature.itemManager.folderName'),
        placeholder: this.translocoService.translate('itemManagerFeature.itemManager.folderName'),
        cancel: this.translocoService.translate('cancel'),
        submit: this.translocoService.translate('itemManagerFeature.itemManager.addFolder'),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.folders),
        duplicateNameErrorMessage: this.translocoService.translate(
          'itemManagerFeature.itemManager.folderDuplicateNameMessage'
        ),
      };
    } else if (itemType === 'itemList') {
      this.modalParameters = {
        action: 'create',
        type: itemType,
        title: this.translocoService.translate('itemManagerFeature.itemManager.addNewItemList'),
        label: this.translocoService.translate('itemManagerFeature.itemManager.itemListName'),
        placeholder: this.translocoService.translate('itemManagerFeature.itemManager.itemListName'),
        cancel: this.translocoService.translate('cancel'),
        submit: this.translocoService.translate('itemManagerFeature.itemManager.addItemList'),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.itemLists),
        duplicateNameErrorMessage: this.translocoService.translate(
          'itemManagerFeature.itemManager.itemListDuplicateNameMessage'
        ),
      };
    } else return;
  }

  editItem() {
    const itemType = this.getActiveElementType();
    this.modalParameters = null;
    this.isBenignClick = true;
    let elementName = this.getActiveElementName();
    if (itemType === 'folder') {
      this.modalParameters = {
        action: 'edit',
        type: itemType,
        title: this.translocoService.translate('itemManagerFeature.itemManager.editFolderName'),
        label: this.translocoService.translate('itemManagerFeature.itemManager.folderName'),
        input: elementName,
        cancel: this.translocoService.translate('cancel'),
        submit: this.translocoService.translate('itemManagerFeature.itemManager.editFolder'),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.folders),
        duplicateNameErrorMessage: this.translocoService.translate(
          'itemManagerFeature.itemManager.folderDuplicateNameMessage'
        ),
      };
    } else if (itemType === 'itemList') {
      this.modalParameters = {
        action: 'edit',
        type: itemType,
        title: this.translocoService.translate('itemManagerFeature.itemManager.editItemListName'),
        label: this.translocoService.translate('itemManagerFeature.itemManager.itemListName'),
        input: elementName,
        cancel: this.translocoService.translate('cancel'),
        submit: this.translocoService.translate('itemManagerFeature.itemManager.editItemList'),
        submitButtonIsEnabled: this.submitButtonIsEnabled,
        primaryCallback: this.modalCallback.bind(this),
        secondaryCallback: this.modalHide.bind(this),
        sender: this,
        list$: of(this.itemLists),
        duplicateNameErrorMessage: this.translocoService.translate(
          'itemManagerFeature.itemManager.itemListDuplicateNameMessage'
        ),
      };
    } else return;
  }

  deleteItem() {
    this.isBenignClick = true;
    const itemType = this.getActiveElementType();
    let elementName = this.getActiveElementName();
    const result = this.showDeleteConfirmationDialog(itemType, elementName);
    if (result) {
      result.show().then((dialogResult: any) => {
        if (dialogResult) {
          this.itemManagerFacade.deleteFolder();
        }
      });
    }
  }

  showDeleteConfirmationDialog(itemType: string, folderName: string) {
    let title, message, confirmButtonLabel, cancelButtonLabel;
    switch (itemType) {
      case 'folder': {
        title = this.translocoService.translate('itemManagerFeature.itemManager.deleteFolderDialog.title');
        message = this.translocoService.translate('itemManagerFeature.itemManager.deleteFolderDialog.message', {
          folderName,
        });
        cancelButtonLabel = this.translocoService.translate(
          'itemManagerFeature.itemManager.deleteFolderDialog.cancelButton'
        );
        confirmButtonLabel = this.translocoService.translate(
          'itemManagerFeature.itemManager.deleteFolderDialog.confirmButton'
        );
        break;
      }
      case 'itemList': {
        title = this.translocoService.translate('itemManagerFeature.itemManager.deleteItemListDialog.title');
        message = this.translocoService.translate('itemManagerFeature.itemManager.deleteItemListDialog.message', {
          itemListName: folderName,
        });
        cancelButtonLabel = this.translocoService.translate(
          'itemManagerFeature.itemManager.deleteItemListDialog.cancelButton'
        );
        confirmButtonLabel = this.translocoService.translate(
          'itemManagerFeature.itemManager.deleteItemListDialog.confirmButton'
        );
        break;
      }
      default:
        return;
    }

    return this.dialogFns.custom({
      title,
      messageHtml: message,
      buttons: [
        <dxButtonOptions>{
          text: cancelButtonLabel,
          elementAttr: { class: 'modal-cancel-button' },
          onClick: (e) => false,
        },
        <dxButtonOptions>{
          text: confirmButtonLabel,
          elementAttr: { class: 'modal-delete-button' },
          onClick: (e) => true,
        },
      ],
      showTitle: true,
    });
  }

  clearSelectedItem() {
    this.resetActiveElement(true);
  }

  importFiles() {
    throw new Error('Method not implemented.');
  }
}
