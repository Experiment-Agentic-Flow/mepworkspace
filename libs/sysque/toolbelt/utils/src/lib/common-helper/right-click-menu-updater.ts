import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

export class RightClickMenuUpdater {
    excludedShapes: string[] = ['CustomContent', 'BuildingLayout', 'Accessories', 'Equipment', 'Assemblies']
    takeOffItems = [
        { text: '0.5x0.5' },
        { text: '0.75x0.75' },
        { text: '1x1' },
        { text: '1.25x1.25' },
        { text: '1.5x1.5' },
        { text: '2x2' },
        { text: '2.5x2.5' },
        { text: '3x3' },
        { text: '3.5x3.5' },
        { text: '4x4' },
    ];
    menuItems: any = [];
    windowName: string = '';

    menuItemsUpdate(item: Item, defaultCategory: string, windowName: string) : any{
      if(!item){
        return;
      }
      this.windowName = windowName;
      switch(this.windowName){
        case "Dockable":
          return this.menuItemsUpdateDockable(item, defaultCategory);
        case "AddFittings":
        case "ManageMode":
          return this.menuItemsUpdateAddFittingsAndManageMode(item);
      }
      return this.menuItems;
    }

    menuItemsUpdateDockable(item: Item, defaultCategory: string) : any{
      this.menuItems = [];
      if(!item.image){
        this.menuItems.push({ text: 'Copy' }, { text: 'Delete' }, { text: 'Download Latest Fitting' });
        return this.menuItems;
      }
      switch (item.itemType) {
        case 'ElectricalTypeItems':
          this.dockableElectricalTypeItems(item);
          break;
        case 'AddDefaultItem':
          this.dockableAddDefaultItems(item, defaultCategory);
          break;
      }
      return this.menuItems;
    }

    menuItemsUpdateAddFittingsAndManageMode(item: Item) : any{
      this.menuItems = [];
      if(!item.image){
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

  dockableElectricalTypeItems(item: Item) {
    if (!item.isSysQueConnectOn) {
      this.menuItems.push({ text: 'Copy' }, { text: 'Duplicate' });

      if (!item.isEditViewSettings) {
        this.menuItems.push({ text: 'Edit' }, { text: 'Delete' });
      }

      if (item.id != null && item.id != '' && item.shape != 'CustomContent') {
        this.menuItems.push({ text: 'Download Latest Fitting' });
      }

    } else {
      this.menuItems.push({ text: 'Take Off', items: this.takeOffItems });
    }
  }

  dockableAddDefaultItems(item: Item, defaultCategory: string) {
    if (!item.isSysQueConnectOn && item.shape != 'Assemblies') {
      this.menuItems.push({ text: 'Copy' });
    }

    this.dockableTakeOffAndTakeOffCuIn(item);

    if (!item.isSysQueConnectOn) {
      if (!this.excludedShapes.includes(item.shape)) {
        this.dockableForOtherShapes(item);
      } else {
        this.dockableForSelectedShapes(item, defaultCategory);
      }
    }
  }

  dockableTakeOffAndTakeOffCuIn(item: Item) {
    if ((item.isHanger == null || item.isHanger == '') && !item.isDisabled) {
      this.menuItems.push({ text: 'Take Off', items: this.takeOffItems });

      if (item.offSetType != null && item.offSetType != '' && item.fittingType == 'MultiPort' 
        && !item.offSetType.includes('Two Point Saddle') && !item.offSetType.includes('Kick 90')) {
        
          this.menuItems.push({ text: 'Take Off-Cut In', items: this.takeOffItems });
      }
    }
  }

  dockableForOtherShapes(item: Item) {
    const isFittingTypeTee = (item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee');
    const isBendTypeValid = (item.bendType === null || item.bendType === '');
    const isOffSetTypeSaddle = (item.offSetType != null && item.offSetType.toLowerCase().includes('saddle'));
    const isOffSetTypeStub = (item.offSetType != null && item.shape != 'Conduit' && item.offSetType.toLowerCase().includes('stub'));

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
          switch (item.isDefault){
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

  dockableForSelectedShapes(item: Item, defaultCategory: string) {
    if (item.isHanger && !item.isDisabled) {
      if (defaultCategory === 'Conduit' || defaultCategory === 'FieldFabConduit') {
        this.menuItems.push({ text: 'Take Off as MultiRack Hanger', items: this.takeOffItems });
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

  addFittingsManageModeElectricalTypeItems() {
    this.menuItems.push({ text: 'Copy' }, { text: 'Edit' }, { text: 'Delete' });
    if(this.windowName === "AddFittings"){
      this.menuItems.push({ text: GlobalConstants.ShowInEnclosingFolderLabel });
    }
  }

  addFittingsManageModeAddDefaultItems(item: Item) {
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

  addFittingsManageModeForOtherShapes(item: Item) {
    const isFittingTypeTee = (item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee');
    const isBendTypeValid = (item.bendType === null || item.bendType === '');
    const isOffSetTypeSaddle = (item.offSetType != null && item.offSetType.toLowerCase().includes('saddle'));
    const isOffSetTypeStub = (item.offSetType != null && item.shape != 'Conduit' && item.offSetType.toLowerCase().includes('stub'));

    switch (item.isDisabled) {
      case true:
        this.menuItems.push({ text: 'Enable' }, { text: 'Delete' });
        break;
      case false:
        this.menuItems.push({ text: 'Edit' }, { text: 'Delete' }, { text: 'Disable' });
        if(!(isFittingTypeTee && !isBendTypeValid) && !isOffSetTypeSaddle && !isOffSetTypeStub){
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

  addFittingsManageModeForSelectedShapes(item: Item) {
    if(!item.isDisabled){
      this.menuItems.push({ text: 'Edit' }, { text: 'Delete' });
    }
  }

  // #endregion
}
