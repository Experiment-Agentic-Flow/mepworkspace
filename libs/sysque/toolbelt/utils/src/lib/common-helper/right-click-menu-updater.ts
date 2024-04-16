/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

export class RightClickMenuUpdater {
  public excludedShapes: string[] = ['CustomContent', 'BuildingLayout', 'Accessories', 'Equipment', 'Assemblies'];
  public takeOffItems: any = [];
  public menuItems: any = [];
  public windowName: string = '';

  public menuItemsUpdate(item: Item, defaultCategory: string, windowName: string, firstCategory: string): any {
    if (!item) {
      return;
    }
    this.windowName = windowName;
    switch (this.windowName) {
      case 'Dockable':
        return this.menuItemsUpdateDockable(item, defaultCategory, firstCategory);
      case 'AddFittings':
      case 'ManageMode':
        return this.menuItemsUpdateAddFittingsAndManageMode(item);
    }
    return this.menuItems;
  }

  public menuItemsUpdateDockable(item: Item, defaultCategory: string, firstCategory: string): any {
    this.menuItems = [];
    if (!item.image) {
      this.menuItems.push({ text: 'Copy' }, { text: 'Delete' }, { text: 'Download Latest Fitting' });
      return this.menuItems;
    }
    switch (item.itemType) {
      case 'ElectricalTypeItems':
        this.dockableElectricalTypeItems(item);
        break;
      case 'AddDefaultItem':
        this.dockableAddDefaultItems(item, defaultCategory, firstCategory);
        break;
    }
    return this.menuItems;
  }

  public menuItemsUpdateAddFittingsAndManageMode(item: Item): any{
    this.menuItems = [];
    if (!item.image) {
      this.menuItems.push({ text: 'Copy' }, { text: 'Delete' });
      return this.menuItems;
    }
    switch (item.itemType) {
      case 'ElectricalTypeItems':
        this.addFittingsManageModeElectricalTypeItems();
        break;
      case 'AddDefaultItem':
        this.addFittingsManageModeAddDefaultItems(item);
        break;
    }
    return this.menuItems;
  }

  // #region Dockable menu options

  public dockableElectricalTypeItems(item: Item): void {
    if (!item.isSysQueConnectOn) {
      this.menuItems.push({ text: 'Copy' }, { text: 'Duplicate' });

      if (!item.isEditViewSettings) {
        this.menuItems.push({ text: 'Edit' }, { text: 'Delete' });
      }

      if (item.id != null && item.id != '' && item.shape != 'CustomContent') {
        this.menuItems.push({ text: 'Download Latest Fitting' });
      }
    } else {
      this.getSizeRange(item);
      this.updateTakeOffMenuItems('Take Off');
    }
  }

  public dockableAddDefaultItems(item: Item, defaultCategory: string, firstCategory: string): void {
    if (!item.isSysQueConnectOn && item.shape != 'Assemblies') {
      this.menuItems.push({ text: 'Copy' });
    }

    this.dockableTakeOffAndTakeOffCutIn(item);

    if (!item.isSysQueConnectOn) {
      if (!this.excludedShapes.includes(item.shape)) {
        this.dockableForOtherShapes(item);
      } else {
        this.dockableForSelectedShapes(item, defaultCategory, firstCategory);
      }
    }
  }

  public dockableTakeOffAndTakeOffCutIn(item: Item): void {
    if ((item.isHanger == null || item.isHanger == '') && !item.isDisabled) {
      this.getSizeRange(item);
      this.updateTakeOffMenuItems('Take Off');
      if (
        item.offSetType != null &&
        item.offSetType != '' &&
        item.fittingType == 'MultiPort' &&
        !item.offSetType.includes('Two Point Saddle') &&
        !item.offSetType.includes('Kick 90')
      ) {
        this.getSizeRange(item);
        this.updateTakeOffMenuItems('Take Off-Cut In');
      }
    }
  }

  private updateTakeOffMenuItems(menuItemText: string): void {
    if (this.takeOffItems.length > 0 && this.takeOffItems[0].text != '') {
      this.menuItems.push({ text: menuItemText, items: this.takeOffItems });
    } else {
      this.menuItems.push({ text: menuItemText });
    }
  }

  public getSizeRange(item: Item): void {
    this.takeOffItems = [];
    const sizeRange = item.sizeRange.split(',');
    if (sizeRange.length > 0) {
      sizeRange.forEach((element) => {
        if (!element.includes('*')) {
          this.takeOffItems.push({ text: element });
        }
      });
    }
  }

  public dockableForOtherShapes(item: Item): void {
    const isFittingTypeTee = item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee';
    const isBendTypeValid = item.bendType === null || item.bendType === '';
    const isOffSetTypeSaddle = item.offSetType != null && item.offSetType.toLowerCase().includes('saddle');
    const isOffSetTypeStub =
      item.offSetType != null && item.shape != 'Conduit' && item.offSetType.toLowerCase().includes('stub');

    switch (item.isDisabled) {
      case true:
        this.menuItems.push({ text: 'Enable' });
        if (!item.isEditViewSettings) {
          this.menuItems.push({ text: 'Delete' });
        }
        break;
      case false:
        if (!item.isEditViewSettings) {
          this.menuItems.push({ text: 'Edit' }, { text: 'Delete' });
        }

        if (!(isFittingTypeTee && !isBendTypeValid) && !isOffSetTypeSaddle && !isOffSetTypeStub) {
          switch (item.isDefault) {
            case true:
              this.menuItems.push({ text: 'Remove default' });
              break;
            case false:
              this.menuItems.push({ text: 'Set as default' });
              break;
          }
        }
        this.menuItems.push({ text: 'Disable' });
        break;
    }
    this.menuItems.push({ text: 'Download Latest Fitting' });
  }

  public dockableForSelectedShapes(item: Item, defaultCategory: string, firstCategory: string): void {
    if (item.isHanger && !item.isDisabled && defaultCategory == 'BuildingLayout') {
      if (firstCategory === 'Conduit' || firstCategory === 'FieldFabConduit') {
        this.menuItems.push({ text: 'Take Off as MultiRack Hanger' });
      }

      this.menuItems.push({ text: 'Place Hanger' });
    }

    if (!item.isDisabled && item.shape != 'Assemblies' && !item.isEditViewSettings) {
      this.menuItems.push({ text: 'Edit' });
    }

    if (!item.isEditViewSettings) {
      this.menuItems.push({ text: 'Delete' });
    }

    if (item.shape != 'Assemblies' && item.shape != 'CustomContent' && item.id != null) {
      this.menuItems.push({ text: 'Download Latest Fitting' });
    }
  }

  // #endregion

  // #region Add Fittings and Manage Mode menu options

  public addFittingsManageModeElectricalTypeItems(): void {
    this.menuItems.push({ text: 'Copy' }, { text: 'Edit' }, { text: 'Delete' });
    if(this.windowName === "AddFittings"){
      this.menuItems.push({ text: GlobalConstants.ShowInEnclosingFolderLabel });
    }
  }

  public addFittingsManageModeAddDefaultItems(item: Item): void {
    if(item.shape !== "Assemblies"){
      this.menuItems.push({ text: 'Copy' });
    }

    if(!this.excludedShapes.includes(item.shape)){
      this.addFittingsManageModeForOtherShapes(item);
    }else{
      this.addFittingsManageModeForSelectedShapes(item);
    }

    if(this.windowName === "AddFittings"){
      this.menuItems.push({ text: GlobalConstants.ShowInEnclosingFolderLabel });
    }
  }

  public addFittingsManageModeForOtherShapes(item: Item): void {
    const isFittingTypeTee = item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee';
    const isBendTypeValid = item.bendType === null || item.bendType === '';
    const isOffSetTypeSaddle = item.offSetType != null && item.offSetType.toLowerCase().includes('saddle');
    const isOffSetTypeStub =
      item.offSetType != null && item.shape != 'Conduit' && item.offSetType.toLowerCase().includes('stub');

    switch (item.isDisabled) {
      case true:
        this.menuItems.push({ text: 'Enable' }, { text: 'Delete' });
        break;
      case false:
        this.menuItems.push({ text: 'Edit' }, { text: 'Delete' }, { text: 'Disable' });
        if (!(isFittingTypeTee && !isBendTypeValid) && !isOffSetTypeSaddle && !isOffSetTypeStub) {
          switch (item.isDefault) {
            case true:
              this.menuItems.push({ text: 'Remove default' });
              break;
            case false:
              this.menuItems.push({ text: 'Set as default' });
              break;
          }
        }
        break;
    }
  }

  public addFittingsManageModeForSelectedShapes(item: Item): void {
    if (!item.isDisabled) {
      this.menuItems.push({ text: 'Edit' }, { text: 'Delete' });
    }
  }

  // #endregion
}
