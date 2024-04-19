/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ElementRef, EventEmitter, HostListener, Inject, Input, NgZone, OnDestroy, OnInit, Output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { DxContextMenuComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { CATEGORY_SCOPE_FACADE_TOKEN, ICategoryScopeFacade, } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { MenuItemProperties } from 'libs/sysque/toolbelt/feature/src/lib/models/menu-item-properties';
import { FittingDefaultReturnCodes } from '../../models/fitting-default-return-codes';
import { GlobalConstants } from '../../constants/global-constants';
import { FittingEnableDisableReturnCodes } from '../../models/fitting-enable-disable-return-codes';
import { DeleteItemReturnCodes } from '../../models/delete-item-return-codes';
import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { IImageLabel } from '../../models/image-label-interface';
import { AddFamilyInformationTypeDialog, FamilyInformationItem } from '../../models/family-information-model';

@Component({
  selector: 'sysque-category-scope',
  templateUrl: './category-scope.component.html',
  styleUrls: ['./category-scope.component.scss'],
})
export class CategoryScopeComponent implements OnInit, OnDestroy {
  @Input() addFittingMode: boolean;
  @Input() categoryList$: Observable<TabDescription[]>;
  @Input() manageMode: boolean;
  @Output() categoryChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() defaultCategory: string;
  @Input() fittingsList: Item[];
  @Input() selectedSystem: any;
  @Input() key: string;
  @Output() copiedItemListChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() showInEnclosingFolder: EventEmitter<Item> = new EventEmitter<Item>();
  windowName: string;
  fittings: Item[];
  defaultItems: any;
  isSelectBoxVisible = false;
  isMenuUpdated = false;
  isLoading = false;
  isError = false;
  loadingMessage = '';
  alertType: string;
  alertMessage: string;
  showClose = false;
  downloadProgress = 10;
  dialogTitle = '';
  dialogBody = '';
  buttonOkOrYes = '';
  isButtonNoDisabled = true;
  rightClickOption = '';
  itemName = '';
  dockedState = new SysqueElectricalState();
  targetWidth: number = window.innerWidth - 300;
  targetHeight: number;
  imageContainerWidth: number;
  imageLabel: IImageLabel;
  // this one can be any,
  // because will be used in the clearTimeout-browser-function
  tooltipTimeout: any;
  showTooltip: boolean = true;
  copiedItemNameList: string[] = [];
  firstCategory: string;

  private dialogType$: Observable<AddFamilyInformationTypeDialog>;
  private dialogTypeSubscription: Subscription;
  private item: Item;

  constructor(@Inject(CATEGORY_SCOPE_FACADE_TOKEN) public categoryFacade: ICategoryScopeFacade, private zone: NgZone) { }

  ngOnInit() {
    if (this.categoryList$) {
      this.categoryList$.subscribe((categories) => {
        if (categories && categories.length > 0) {
          this.firstCategory = categories[0].tabName;
        }
      });
    }
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  @ViewChildren(DxContextMenuComponent) contextMenus: QueryList<DxContextMenuComponent>;
  @ViewChild(DxSelectBoxComponent) dxSelectBox: DxSelectBoxComponent;
  @ViewChild('selectBoxContainer', { read: ElementRef }) selectBoxContainer: ElementRef;
  @ViewChild('categoryContainer') categoryContainer: ElementRef;
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    this.contextMenus?.forEach((contextMenu) => {
      if (contextMenu.visible) {
        contextMenu.visible = false;
        this.isMenuUpdated = false;
      }
    });
    this.showTooltip = true;

    this.fittingsList?.forEach((fitting) => {
      fitting.tooltipVisible = false;
    });

    if (this.dxSelectBox && this.dxSelectBox.opened) {
      const clickedInside = this.selectBoxContainer.nativeElement.contains(event.target);
      if (!clickedInside) {
        this.dxSelectBox.opened = false;
      }
    }
  }

  @HostListener('document:contextmenu', ['$event'])
  onDocumentRightClick(event: MouseEvent) {
    this.isMenuUpdated = false;
    this.showTooltip = false;
  }

  getImageLabel(item: Item): IImageLabel {
    this.imageLabel = { label: '', hasDescription: true };
    switch (item.imageDescriptionType) {
      //case image with family name
      case ImageDescriptionType.IFN: {
        this.imageLabel.label = item.name;
        break;
      }
      //case image with description instance
      case ImageDescriptionType.IDS: {
        this.imageLabel.label = item.descriptionInstance;
        break;
      }
      //case image with description type
      case ImageDescriptionType.IDT: {
        this.imageLabel.label = item.descriptionType;
        break;
      }
      //case image with no description
      default: {
        this.imageLabel.label = '';
        this.imageLabel.hasDescription = false;
        break;
      }
    }
    return this.imageLabel;
  }

  updateMenuItems(item: Item) {
    if (this.isMenuUpdated || !item) {
      return;
    }
    switch (this.key) {
      case 'src': {
        this.windowName = 'ManageMode';
        break;
      }
      case 'adf': {
        this.windowName = 'AddFittings';
        break;
      }
      case 'sp': {
        this.windowName = 'Dockable';
        break;
      }
    }
    this.defaultItems = this.categoryFacade.menuItemsUpdate(item, this.defaultCategory, this.windowName);
    this.isMenuUpdated = true;
  }

  onContextMenuShowing(event) {
    this.contextMenus.forEach((contextMenu) => {
      if (contextMenu !== event.component) {
        contextMenu.visible = false;
      }
    });
    this.showTooltip = false;
  }

  onContextMenuItemClick($event, item: Item, i: number) {
    switch ($event.itemData.text.toLowerCase()) {
      case GlobalConstants.DownloadLatestFitting: {
        this.downloadFittingLogic(item, i);
        break;
      }
      case GlobalConstants.SetAsDefault:
      case GlobalConstants.RemoveDefault: {
        this.setRemoveDefaultLogic($event, item, i);
        this.updateManageDest();
        break;
      }
      case GlobalConstants.Enable:
      case GlobalConstants.Disable: {
        this.enableDisableFittingLogic($event, item, i);
        this.updateManageDest();
        break;
      }
      case GlobalConstants.Copy: {
        this.setStyle(GlobalConstants.Copy, item);
        this.copiedItemListChanged.emit(item);
        break;
      }
      case GlobalConstants.Edit: {
        item.isFromEdit = true;
        this.categoryFacade.updateLocalStorage(GlobalConstants.FAMILY_INFIORMATION_ITEM, item);
        this.categoryFacade.getAddFamilyInformationDialogType(item);
        break;
      }
      case GlobalConstants.Duplicate: {
        item.isFromDuplicate = true;
        this.categoryFacade.updateLocalStorage(GlobalConstants.FAMILY_INFIORMATION_ITEM, item);
        this.categoryFacade.getAddFamilyInformationDialogType(item);
        break;
      }
      case GlobalConstants.Delete: {
        this.deleteItemlogic(item.name);
        break;
      }
      case GlobalConstants.ShowInEnclosingFolder: {
        this.showInEnclosingFolder.emit(item);
        break;
      }
    }
  }

  updateManageDest() {
    if (this.key === 'src') {
      this.categoryFacade.getLocalStorageUpdateForManageDest();
    }
  }

  //#region Download fitting logic

  downloadFittingLogic(item: Item, i: number) {
    this.setDialogProperties(item.name);

    this.downloadProgress = 10;
    const intervalId = setInterval(() => {
      this.zone.run(() => {
        this.downloadProgress = (this.downloadProgress || 0) + 20;
        if (this.downloadProgress >= 100) {
          clearInterval(intervalId);
          this.isError = !this.categoryFacade.downloadFitting(item.id);
          if (!this.isError) {
            this.updateTootltip(item.name, i);
          } else {
            this.setErrorDialogMessages();
          }
          this.isLoading = false;
        }
      });
    }, 1500);
  }

  setDialogProperties(itemName: string) {
    this.isLoading = true;
    this.loadingMessage = itemName;
    this.showClose = false;
    this.alertType = AlertType.Info;
    this.alertMessage = '<strong>Downloading</strong>' + '  ' + itemName;
  }

  updateTootltip(itemName: string, i: number) {
    this.fittings = this.categoryFacade.getFittings(this.selectedSystem, this.defaultCategory);
    for (let index = 0; index < this.fittings.length; index++) {
      if (this.fittings[index].name === itemName) {
        this.fittingsList[i] = this.fittings[index];
        this.fittingsList[i].tooltipItems = this.categoryFacade.getTooltipItemInfo(this.fittingsList[i], this.firstCategory);
      }
    }
  }

  setErrorDialogMessages() {
    this.dialogTitle = GlobalConstants.TitleForUnableToDownloadLatestFitting;
    this.dialogBody = GlobalConstants.BodyForUnableToDownloadLatestFitting;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  //#endregion

  //#region Set/Remove default & enable/disable logic

  setRemoveDefaultLogic($event, item: Item, i: number) {
    if (!item.name || !this.defaultCategory || !this.selectedSystem) {
      this.caseErrorDefault();
      return;
    }
    const menuItemProperties: MenuItemProperties = {
      categoryName: this.defaultCategory,
      systemName: this.selectedSystem,
      itemName: item.name
    };
    const isDefault = $event.itemData.text.toLowerCase() === GlobalConstants.SetAsDefault;
    const result: FittingDefaultReturnCodes = this.categoryFacade.setRemoveDefaultFitting(menuItemProperties, isDefault);
    switch (result) {
      case FittingDefaultReturnCodes.SetAsDefault:
      case FittingDefaultReturnCodes.RemoveAsDefault: {
        this.casesSetOrRemoveDefault(item, i, isDefault);
        break;
      }
      case FittingDefaultReturnCodes.NotAvailable: {
        this.caseNotAvailableDefault(item.name);
        break;
      }
      case FittingDefaultReturnCodes.NoSystemDef: {
        this.caseNoSystemDefDefault();
        break;
      }
      case FittingDefaultReturnCodes.Error: {
        this.caseErrorDefault();
        break;
      }
    }
  }

  casesSetOrRemoveDefault(item: Item, i: number, isDefault: boolean) {
    item.isDefault = isDefault;
    this.updateItemsList();
  }

  updateItemsList() {
    this.fittingsList = this.categoryFacade.getFittings(this.selectedSystem, this.defaultCategory);
    for (let index = 0; index < this.fittingsList.length; index++) {
      this.fittingsList[index].tooltipItems = this.categoryFacade.getTooltipItemInfo(this.fittingsList[index], this.firstCategory);
    }
  }

  caseNotAvailableDefault(itemName: string) {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDefaultPosition;
    this.dialogBody = itemName + GlobalConstants.BodyForUnavailableDefaultPosition;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  caseNoSystemDefDefault() {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDefaultPosition;
    this.dialogBody = GlobalConstants.BodyForNoSystemDef;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  caseErrorDefault() {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDefaultPosition;
    this.dialogBody = GlobalConstants.BodyForErrorDefaultPosition;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  //#endregion

  //#region Enable/Disable logic

  enableDisableFittingLogic($event, item: Item, i: number) {
    if (!item.name || !this.defaultCategory || !this.selectedSystem) {
      this.caseErrorEnableDisable();
      return;
    }
    const menuItemProperties: MenuItemProperties = {
      categoryName: this.defaultCategory,
      systemName: this.selectedSystem,
      itemName: item.name
    };
    const result: FittingEnableDisableReturnCodes = this.categoryFacade.enableDisableFitting(menuItemProperties);
    switch (result) {
      case FittingEnableDisableReturnCodes.Enable:
      case FittingEnableDisableReturnCodes.Disable: {
        this.casesEnableOrDisable();
        break;
      }
      case FittingEnableDisableReturnCodes.NoSystemDef: {
        this.caseNoSystemDefEnableDisable();
        break;
      }
      case FittingEnableDisableReturnCodes.Error: {
        this.caseErrorEnableDisable();
        break;
      }
    }
  }

  casesEnableOrDisable() {
    this.updateItemsList();
  }

  caseNoSystemDefEnableDisable() {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDisableEnablePosition;
    this.dialogBody = GlobalConstants.BodyForNoSystemDef;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  caseErrorEnableDisable() {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDisableEnablePosition;
    this.dialogBody = GlobalConstants.BodyForErrorDisableEnablePosition;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  //#endregion

  //#region Copy logic

  setStyle(value: string, item: Item) {
    this.copiedItemNameList = this.categoryFacade.getLocalStorageUpdateForCopiedItems();
    const img = document.getElementById('s_' + item.displayPosition + '-src');
    const divElement = document.getElementById('s_' + item.displayPosition + '-src-d');
    if (value == GlobalConstants.Copy) {
      this.copiedItemNameList.push('s_' + item.displayPosition);
      img.style.opacity = '0.5';
      img.style.border = '2px solid rgba(0, 0, 0, 0.22)';
      divElement.style.backgroundColor = '#f3f3f3';
    }
    this.categoryFacade.updateLocalStorage(GlobalConstants.CopiedItems, this.copiedItemNameList);
  }

  resetStyle(item: Item, cancel: boolean) {
    const itemIdList = this.categoryFacade.getLocalStorageUpdateForCopiedItems();
    if (cancel) {
      this.cancelClick(itemIdList, item);
    } else {
      this.replaceItems(itemIdList);
    }
  }

  replaceItems(itemIdList: string[]) {
    itemIdList.forEach((element) => {
      const img = document.getElementById(element + '-src');
      const divElement = document.getElementById(element + '-src-d');
      this.setImgStyle(img, divElement);
    });
    this.categoryFacade.updateLocalStorage(GlobalConstants.CopiedItems, []);
  }

  setImgStyle(img: HTMLElement, divElement: HTMLElement) {
    img.style.border = 'none';
    divElement.style.backgroundColor = 'transparent';
    img.style.opacity = 'unset';
  }

  cancelClick(itemIdList: string[], item: Item) {
    const fIndex = itemIdList.findIndex((element) => element === 's_' + item.displayPosition);
    itemIdList.splice(fIndex, 1);
    this.categoryFacade.updateLocalStorage(GlobalConstants.CopiedItems, itemIdList);
    const img = document.getElementById('s_' + item.displayPosition + '-src');
    const divElement = document.getElementById('s_' + item.displayPosition + '-src-d');
    this.setImgStyle(img, divElement);
  }

  //#endregion

  //#region Delete logic

  deleteItemlogic(itemName: string) {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDeleteFitting;
    this.dialogBody = GlobalConstants.BodyForDeleteFitting;
    this.buttonOkOrYes = 'YES';
    this.isButtonNoDisabled = false;
    this.rightClickOption = GlobalConstants.Delete;
    this.itemName = itemName;
  }

  responsesOfDelete(response: DeleteItemReturnCodes) {
    switch (response) {
      case DeleteItemReturnCodes.Success: {
        this.updateItemsList();
        this.isError = false;
        break;
      }
      case DeleteItemReturnCodes.NotAvailable: {
        this.caseNotAvailableDelete();
        break;
      }
      case DeleteItemReturnCodes.Error: {
        this.caseErrorDelete();
        break;
      }
    }
  }

  caseNotAvailableDelete() {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForUnableDelete + this.defaultCategory + ' is required.';
    this.dialogBody = GlobalConstants.BodyForUnableDelete + this.defaultCategory;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  caseErrorDelete() {
    this.isError = true;
    this.dialogTitle = GlobalConstants.TitleForDeleteFitting;
    this.dialogBody = GlobalConstants.BodyForErrorDelete;
    this.buttonOkOrYes = 'OK';
    this.isButtonNoDisabled = true;
  }

  deleteItemYes() {
    if (!this.itemName || !this.defaultCategory || !this.selectedSystem) {
      this.caseErrorDelete();
      return;
    }
    const menuItemProperties: MenuItemProperties = {
      categoryName: this.defaultCategory,
      systemName: this.selectedSystem,
      itemName: this.itemName
    };
    this.responsesOfDelete(this.categoryFacade.deleteItem(menuItemProperties));
    this.updateManageDest();
    this.rightClickOption = '';
  }

  //#endregion 

  handleComplete(e) {
    alert('Completed');
  }

  onOkClick() {
    if (this.buttonOkOrYes === 'OK') {
      this.isError = false;
      return;
    }
    if (this.rightClickOption === GlobalConstants.Delete) {
      this.deleteItemYes();
    }
    this.isButtonNoDisabled = true;
  }

  onNoClick() {
    this.isError = false;
    this.isButtonNoDisabled = true;
  }

  onCategoryChanged(e: any) {
    this.defaultCategory = e.value;
    this.categoryChanged.emit(e);
  }

  tooltipMouseEnter(i: number) {
    this.categoryFacade.getLocalStorageUpdate().next('tooltipenter');
    for (let index = 0; index < this.fittingsList.length; index++) {
      if (index !== i) {
        this.fittingsList[index].tooltipVisible = false;
      } else {
        // Cancel any existing timeout to prevent
        // multiple tooltips from being scheduled
        if (this.tooltipTimeout) {
          clearTimeout(this.tooltipTimeout);
        }
        this.tooltipTimeout = setTimeout(() => {
          this.fittingsList[i].tooltipVisible = true;
        }, 1000);
      }
    }
  }

  tooltipMouseLeave(e: any, i: number) {
    for (let index = 0; index < this.fittingsList.length; index++) {
      if ((e?.relatedTarget?.classList?.contains('img-borderless') || e?.relatedTarget?.classList?.contains('dx-popover-arrow')) && index === i) {
        this.fittingsList[i].tooltipVisible = true;
      } else {
        this.fittingsList[index].tooltipVisible = false;
      }
    }
  }

  addFittingClickedNotification() {
    this.categoryFacade.updateLocalStorage(GlobalConstants.ADD_FITTING_MODE_CLICKED, true);
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.key === 'familyInformationResponse') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue) as FamilyInformationItem;
      this.categoryFacade.createAddFamilyInformationBasedOnItemType(response.DialogType);
    }
  }

  public ngOnDestroy(): void {
    this.dialogTypeSubscription?.unsubscribe();
  }
}
