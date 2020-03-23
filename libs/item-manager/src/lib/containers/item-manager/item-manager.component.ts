import { ItemManagerObject } from './../../models/item-manager.model';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { takeWhile, takeUntil } from 'rxjs/operators';
import * as _ from 'lodash';
import { ContentPaneComponent } from '../../components/content-pane/content-pane.component';
import { ModalService } from '@hcworkspace/modal';
import { TranslocoService } from '@ngneat/transloco';
import { ModalTemplateComponent } from '../../../../../modal/src/lib/templates/confirmdenyinput/confirmdenyinputmodal.template';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {

  alive = true;
  activeElement: string;
  activeElementUpdated: boolean;
  isBenignClick: boolean; // clicks that are "OK" that should not deactive items, folders, modals (like when click delete button etc)
  isWindowClick: boolean; // track clicks that should trigger deactivate items, folders, modals, etc
  currentFolderId: string;
  hasNewElement: boolean; // controls auto-scrolling when new element is present
  
  modalWindow: ModalService;
  childFolders: ItemManagerObject[];
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  folderIdFromRoute: string = null;
  listIdFromRoute: string = null;
  navData = [
    {
      path: "/itemmanager",
      name: "Item Library"
    }
  ]

  breadcrumbArray = [];

  constructor(private modal: ModalService, 
    private itemManagerFacade: ItemManagerFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private route: ActivatedRoute) {
      this.hasNewElement = false;
      this.modalWindow = modal;
  }

  ngOnInit() {
    this.itemManagerFacade.currentFolderInfo$
      .pipe(takeWhile(() => this.alive))
      .subscribe(ItemManagerObject => {
        this.currentFolderId = ItemManagerObject.id;
        this.populateChildFolders(ItemManagerObject);
        this.populateBreadcrumbs(ItemManagerObject);
      });

    this.route.paramMap.subscribe(pMap => { 
      this.folderIdFromRoute = pMap.get('folderId'); // folderId will be null if at /lists/ or empty string if at root
      this.listIdFromRoute = pMap.get('listId');  // listId will be null if we are looking for item list

      if(this.folderIdFromRoute != null && this.folderIdFromRoute != "") {
        this.itemManagerFacade.loadFolder(this.folderIdFromRoute);
      }
      else if(this.listIdFromRoute != null && this.listIdFromRoute != "") {
        this.itemManagerFacade.loadFolder(this.listIdFromRoute);
      }
      else {
        this.itemManagerFacade.loadFolder("");
      }
    })
    
    window.addEventListener("click", this.handleWindowClick)
  }

  ngOnDestroy() {
    this.alive = false;
    window.removeEventListener("click", this.handleWindowClick);
  }

  handleWindowClick = (event) => {
    this.isWindowClick = true;
    this.resetActiveElement();
    event.stopPropagation();
  }

  populateChildFolders(ItemManagerObject: ItemManagerObject) {
    this.childFolders = _.cloneDeep(ItemManagerObject.childFolders);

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
    let tmpFolder = this.childFolders.find( folder =>  { 
      let tmpIdentifier = folder.name + folder.sortOrder;
      return tmpIdentifier == this.createdItemIdentifier;
    });

    if ( tmpFolder && tmpFolder.id ) {
      this.setHasNewElement(true);
      this.setActiveElement(tmpFolder.id, false);
    }
    else {
      this.setHasNewElement(false);
    }
  }

  populateBreadcrumbs(ItemManagerObject: ItemManagerObject) {
    let crumbs = [];
    for(let i = ItemManagerObject.parentFolders.length - 1; i >=0; i--) {
      crumbs.push({
        name: ItemManagerObject.parentFolders[i].name,
        path: (i == ItemManagerObject.parentFolders.length - 1) ? '/itemmanager/' : '/itemmanager/' + ItemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      })
    }

      this.breadcrumbArray = crumbs;
  }

  setHasNewElement(hasNewElement: boolean) {
    this.hasNewElement = hasNewElement;
  }

  setActiveElement(id: string, isClick: boolean = true) {
    if (this.isWindowClick) {
      this.isBenignClick = true;
    }

    // Checks if this id exists in folders or itemLists
    if((this.childFolders || [])
      .filter(item => item.id === id).length === 0) {
      this.activeElement = undefined;
      return;
    }

    if (isClick) { 
      // Activated by directly clicking the folder or item list
      if(this.activeElement === id) {
        if(this.getActiveElementType() === "folder") {
          this.resetActiveElement(true);
          this.router.navigate(['/itemmanager/', id]);
          return;
        }
        if(this.getActiveElementType() === "itemList") {
          this.resetActiveElement(true);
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
  }

  resetActiveElement(force: boolean = false) {
    if(this.isWindowClick) {
      this.isWindowClick = false;
    }    
    if(force || !this.activeElementUpdated && !this.isBenignClick) {
      this.activeElement = undefined;
    }
    this.activeElementUpdated = false;
    this.isBenignClick = false;
  }

  getActiveElementName() {
    if(!this.activeElement)
      return null;
    
    return (this.childFolders || []).filter(item => item.id === this.activeElement)[0].name;
  }

  getActiveElementSortOrder() {
    if(!this.activeElement)
      return null;
    
    return (this.childFolders || []).filter(item => item.id === this.activeElement)[0].sortOrder;
  }

  getActiveElementType() {
    if(!this.activeElement)
      return null;

    if(this.folders.filter(item => item.id === this.activeElement).length !== 0)
      return "folder";
    else if(this.itemLists.filter(item => item.id === this.activeElement).length !== 0)
      return "itemList";
    else
      return null;
  }

  editButtonClick() {
    this.updateElement(this.getActiveElementType());
  }

  deleteButtonClick() {
    this.isBenignClick = true;
  }
  
  newFolderButtonClick() {
    this.createNewElement("folder");
  }

  newItemListButtonClick() {
    this.createNewElement("itemList");
  }
  
  upsert(itemType, name, isEdit: boolean = false) {
    let sfvm = new ItemManagerObject();
    
    sfvm = { ...sfvm, name: name }

    if(this.activeElement && isEdit) {
      sfvm.id = this.activeElement;
      this.editedItemIdentifier = sfvm.id;
    }

    sfvm.isItemList = itemType === 'itemList';

    if(!sfvm.id) {
      sfvm.sortOrder = 1;

      if(sfvm.isItemList && this.itemLists) {
        sfvm.sortOrder = this.itemLists.length + 1;
      }
      else if(!sfvm.isItemList && this.folders) {
        sfvm.sortOrder = this.folders.length + 1;
      }
    }
    else {
      sfvm.sortOrder = this.getActiveElementSortOrder();
    }

    sfvm.parentId = this.currentFolderId;

    if(isEdit) {
      this.itemManagerFacade.editFolder(sfvm);
    }
    else {
      this.createdItemIdentifier = sfvm.name + sfvm.sortOrder;
      this.itemManagerFacade.saveFolder(sfvm);
    }
  }

  submitButtonIsEnabled(input: string) {
    if(!input)
      return false;
    return input.trim().length > 0;      
  }

  createNewElement(elementType) {
    this.isBenignClick = true;
    let modalParameters;
    if(elementType === "folder") {
      modalParameters = {
        title: this.translocoService.translate("itemManager.addFolder"),
        label: this.translocoService.translate("itemManager.folderName"),
        placeholder: this.translocoService.translate("itemManager.folderName"),
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.createFolder"),
        submitButtonIsEnabled: this.submitButtonIsEnabled
      };

    }
    else if(elementType === "itemList") {
      modalParameters = {
        title: this.translocoService.translate("itemManager.addItemList"),
        label: this.translocoService.translate("itemManager.itemListName"),
        placeholder: this.translocoService.translate("itemManager.itemListName"),
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.createItemList"),
        submitButtonIsEnabled: this.submitButtonIsEnabled
      };
    }
    else
      return;
    
    let activeModal = this.modalWindow.open(ModalTemplateComponent, modalParameters);

    activeModal.afterClosed.subscribe(result => {
      this.isBenignClick = true;
      if(result) {
        this.upsert(elementType, result);
      }
    });
  }

  updateElement(elementType) {
    this.isBenignClick = true;
    let modalParameters;
    let elementName = this.getActiveElementName();
    if(elementType === "folder") {
      modalParameters = {
        title: this.translocoService.translate("itemManager.editFolderName"),
        label: this.translocoService.translate("itemManager.folderName"),
        input: elementName,
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.editFolder"),
        submitButtonIsEnabled: this.submitButtonIsEnabled
      };

    }
    else if(elementType === "itemList") {
      modalParameters = {
        title: this.translocoService.translate("itemManager.editItemListName"),
        label: this.translocoService.translate("itemManager.itemListName"),
        input: elementName,
        cancel: this.translocoService.translate("cancel"),
        submit: this.translocoService.translate("itemManager.editItemList"),
        submitButtonIsEnabled: this.submitButtonIsEnabled
      };
    }
    else
      return;
    
    let activeModal = this.modalWindow.open(ModalTemplateComponent, modalParameters);

    activeModal.afterClosed.subscribe(result => {
      this.isBenignClick = true;
      if(result) {
        this.upsert(elementType, result, true);
      }
    });
  }
}
