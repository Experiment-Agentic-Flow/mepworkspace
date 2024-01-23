export class MenuUpdater {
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
    defaultItems = [];

    menuItemsUpdate(item, defaultCategory) : any{
      this.defaultItems = [];
      if (item.itemType === 'ElectricalTypeItems') {
        this.updateMenuItemsForElectricalTypeItems(item);
      } else if (item.itemType === 'AddDefaultItem') {
        this.updateMenuItemsForAddDefaultItems(item, defaultCategory);
      }
      return this.defaultItems;
  }

  updateMenuItemsForElectricalTypeItems(item) {
    if (!item.isSysQueConnectOn) {
        this.defaultItems.push({ text: 'Copy' }, { text: 'Duplicate' });
      if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Edit' }, { text: 'Delete' });
      }
      if (item.id != null && item.id != '' && item.shape != 'CustomContent') {
        this.defaultItems.push({ text: 'Download latest fitting' });
      }
    } else {
        this.defaultItems.push({ text: 'Take Off', items: this.takeOffItems });
    }
  }

  updateMenuItemsForAddDefaultItems(item, defaultCategory) {
    if (!item.isSysQueConnectOn && item.Shape != 'Assemblies') {
        this.defaultItems.push({ text: 'Copy' });
    }

    this.checkOptionsTakeOffAndTakeOffCuIn(item);

    if (!item.isSysQueConnectOn) {
      if (item.shape != 'CustomContent' && item.shape != 'Accessories' && item.shape != 'Assemblies' 
            && item.shape != 'BuildingLayout' && item.shape != 'Equipment') {
        this.optionsForOtherShapes(item);
      } else if (item.shape === 'CustomContent' || item.shape === 'BuildingLayout' || item.shape === 'Accessories' 
                    || item.shape === 'Equipment' || item.shape === 'Assemblies') {
        this.optionsForSelectedShapes(item, defaultCategory);
      }
    }
  }

  checkOptionsTakeOffAndTakeOffCuIn(item) {
    if (item.isHanger == null || (item.isHanger == '' && !item.isEnabled)) {
        this.defaultItems.push({ text: 'Take Off', items: this.takeOffItems });
      if (item.offSetType != null && item.offSetType != '' && item.fittingType == 'MultiPort' 
            && !item.offSetType.includes('Two Point Saddle') && !item.offSetType.includes('Kick 90')
      ) {
        this.defaultItems.push({ text: 'Take Off-Cut In', items: this.takeOffItems });
      }
    }
  }

  optionsForOtherShapes(item) {
    if (!item.isEnabled) {
      if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Edit' }, { text: 'Delete' });
      }
      if (
        !(
          (item.fittingType === 'LadderCableTrayTee' || item.fittingType === 'ChannelCableTrayTee') &&
          !(item.bendType === null || item.bendType === '')
        ) &&
        !(item.offSetType != null && item.offSetType.includes('saddle')) &&
        !(item.offSetType != null && item.shape != 'Conduit' && item.offSetType.includes('stub'))
      ) {
        if (item.isDefault) {
            this.defaultItems.push({ text: 'Remove default' });
        } else {
            this.defaultItems.push({ text: 'Set as default' });
        }
      }
      this.defaultItems.push({ text: 'Disable' });
    } else if (item.isEnabled) {
        this.defaultItems.push({ text: 'Enable' });
      if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Delete' });
      }
    }
    this.defaultItems.push({ text: 'Download Latest Fitting' });
  }

  optionsForSelectedShapes(item, defaultCategory) {
    if (item.isHanger && !item.disableFor) {
      if (defaultCategory === 'Conduit' || defaultCategory === 'FieldFabConduit') {
        this.defaultItems.push({ text: 'Take Off as MultiRack Hanger', items: this.takeOffItems });
      }
      this.defaultItems.push({ text: 'Place Hanger' });
    }
    if (!item.isEnabled && item.shape != 'Assemblies' && !item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Edit' });
    }
    if (!item.isEditViewSettings) {
        this.defaultItems.push({ text: 'Delete' });
    }
    if (item.shape != 'Assemblies' && item.shape != 'CustomContent' && item.id != null) {
        this.defaultItems.push({ text: 'Download Latest Fitting' });
    }
  }
}
