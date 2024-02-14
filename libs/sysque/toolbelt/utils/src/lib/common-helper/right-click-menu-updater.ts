import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

export class RightClickMenuUpdater {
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

    menuItemsUpdate(item: Item, defaultCategory: string) : any{
      this.menuItems = [];
      if(item.image === null || item.image === undefined || item.image === ''){
        this.menuItems.push({ text: 'Copy' }, { text: 'Delete' }, { text: 'Download Latest Fitting' });
        return this.menuItems;
      }else if (item.itemType === 'ElectricalTypeItems') {
        this.updateMenuItemsForElectricalTypeItems(item);
      } else if (item.itemType === 'AddDefaultItem') {
        this.updateMenuItemsForAddDefaultItems(item, defaultCategory);
      }
      return this.menuItems;
  }

  updateMenuItemsForElectricalTypeItems(item: Item) {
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

  updateMenuItemsForAddDefaultItems(item: Item, defaultCategory: string) {
    if (!item.isSysQueConnectOn && item.shape != 'Assemblies') {
        this.menuItems.push({ text: 'Copy' });
    }

    this.checkOptionsTakeOffAndTakeOffCuIn(item);

    const excludedShapes = ['CustomContent', 'BuildingLayout', 'Accessories', 'Equipment', 'Assemblies']

    if (!item.isSysQueConnectOn) {
      if (!excludedShapes.includes(item.shape)) {
        this.optionsForOtherShapes(item);
      } else {
        this.optionsForSelectedShapes(item, defaultCategory);
      }
    }
  }

  checkOptionsTakeOffAndTakeOffCuIn(item: Item) {
    if (item.isHanger == null || (item.isHanger == '' && !item.isEnabled)) {
        this.menuItems.push({ text: 'Take Off', items: this.takeOffItems });
      if (item.offSetType != null && item.offSetType != '' && item.fittingType == 'MultiPort' 
            && !item.offSetType.includes('Two Point Saddle') && !item.offSetType.includes('Kick 90')
      ) {
        this.menuItems.push({ text: 'Take Off-Cut In', items: this.takeOffItems });
      }
    }
  }

  optionsForOtherShapes(item: Item) {
    const isFittingTypeTee = (item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee');
    const isBendTypeValid = (item.bendType === null || item.bendType === '');
    const isOffSetTypeSaddle = (item.offSetType != null && item.offSetType.includes('saddle'));
    const isOffSetTypeStub = (item.offSetType != null && item.shape != 'Conduit' && item.offSetType.includes('stub'));

    if (!item.isEnabled) {
      if (!item.isEditViewSettings) {
        this.menuItems.push({ text: 'Edit' }, { text: 'Delete' });
      }
      if (!(isFittingTypeTee && !isBendTypeValid) && !isOffSetTypeSaddle && !isOffSetTypeStub) {
        if (item.isDefault) {
            this.menuItems.push({ text: 'Remove default' });
        } else {
            this.menuItems.push({ text: 'Set as default' });
        }
      }
      this.menuItems.push({ text: 'Disable' });
    } else if (item.isEnabled) {
        this.menuItems.push({ text: 'Enable' });
      if (!item.isEditViewSettings) {
        this.menuItems.push({ text: 'Delete' });
      }
    }
    this.menuItems.push({ text: 'Download Latest Fitting' });
  }

  optionsForSelectedShapes(item: Item, defaultCategory: string) {
    if (item.isHanger && !item.isEnabled) {
      if (defaultCategory === 'Conduit' || defaultCategory === 'FieldFabConduit') {
        this.menuItems.push({ text: 'Take Off as MultiRack Hanger', items: this.takeOffItems });
      }
      this.menuItems.push({ text: 'Place Hanger' });
    }
    if (!item.isEnabled && item.shape != 'Assemblies' && !item.isEditViewSettings) {
        this.menuItems.push({ text: 'Edit' });
    }
    if (!item.isEditViewSettings) {
        this.menuItems.push({ text: 'Delete' });
    }
    if (item.shape != 'Assemblies' && item.shape != 'CustomContent' && item.id != null) {
        this.menuItems.push({ text: 'Download Latest Fitting' });
    }
  }
}
