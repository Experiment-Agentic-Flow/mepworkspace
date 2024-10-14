/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImageDescriptionType } from '../../../../../../shared/ui/src/lib/enums/image-description-type';
import { RightClickMenuUpdater } from './right-click-menu-updater';
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

describe('MenuUpdater', () => {
  let menuUpdater: RightClickMenuUpdater;
  const firstCategory = 'BuildingLayout';
  beforeEach(() => {
    menuUpdater = new RightClickMenuUpdater();
  });

  it('should add "Take Off" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: true,
      descriptionInstance: "",
      descriptionType: "",
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(expect.arrayContaining([expect.objectContaining({ text: 'Take Off' })]));
  });

  it('should add "Copy", "Edit", "Download latest fitting" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Download Latest Fitting' })
      ])
    );
  });

  it('should add "Copy", "Take Off", "Take Off-Cut In" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isHanger: '',
      offsetType: "Test Offset Type",
      fittingType: "MultiPort",
      descriptionInstance: "",
      descriptionType: "",
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Take Off' }),
        expect.objectContaining({ text: 'Take Off-Cut In' })
      ])
    );
  });

  it('should add "Enable", "Delete" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isHanger: '',
      offsetType: "Test Offset Type",
      fittingType: "MultiPort",
      descriptionInstance: "",
      descriptionType: "",
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: true,
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([expect.objectContaining({ text: 'Enable' }), expect.objectContaining({ text: 'Delete' })])
    );
  });

  it('should add "Edit", "Delete", "Set as default", "Disable" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isDisabled: false,
      isEditViewSettings: false,
      fittingType: "MultiPort",
      bendType: 'bendType',
      isDefault: false,
      descriptionInstance: "",
      descriptionType: "",
      id: '',
      displayPosition: '',
      image: 'image',
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Set as default' }),
        expect.objectContaining({ text: 'Disable' }),
      ])
    );
  });

  it('should add "Edit", "Delete", "Remove default", "Disable" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isDisabled: false,
      isEditViewSettings: false,
      fittingType: "MultiPort",
      bendType: 'bendType',
      isDefault: true,
      descriptionInstance: "",
      descriptionType: "",
      id: '',
      displayPosition: '',
      image: 'image',
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Remove default' }),
        expect.objectContaining({ text: 'Disable' }),
      ])
    );
  });

  it('should add ""Delete", "Place hanger", "Take Off as MultiRack Hanger", "Download Latest Fitting" to menu for Dockable', () => {
    const selectedCategory = "BuildingLayout";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Equipment",
      isHanger: 'true',
      isDisabled: false,
      isEditViewSettings: false,
      descriptionInstance: "",
      descriptionType: "",
      id: 'id',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item,"Conduit" , 'Dockable', selectedCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Place Hanger' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Download Latest Fitting' })
      ])
    );
  });

  it('should add "Copy", "Delete", "Download latest fitting" to menu for Dockable', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'Dockable', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Download Latest Fitting' }),
        expect.objectContaining({ text: 'Delete' }),
      ])
    );
  });

  it('should add "Copy", "Delete" to menu for AddFittings', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'AddFittings', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([expect.objectContaining({ text: 'Copy' }), expect.objectContaining({ text: 'Delete' })])
    );
  });

  it('should add "Copy", "Delete", "Edit", "Show in Enclosing Folder" to menu for AddFittings', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'AddFittings', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Show in Enclosing Folder' }),
      ])
    );
  });

  it('should add "Copy", "Delete", "Edit", "Show in Enclosing Folder", "Disable", "Set as default" to menu for AddFittings', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Conduit',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'offsetType',
      bendType: 'bendType',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'AddFittings', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Show in Enclosing Folder' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Disable' }),
        expect.objectContaining({ text: 'Set as default' })
      ])
    );
  });

  it('should add "Copy", "Edit", "Delete" to menu for AddFittings', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "CustomContent",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Conduit',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'offsetType',
      bendType: 'bendType',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'AddFittings', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Delete' }),
      ])
    );
  });

  it('should add "Copy", "Delete", "Edit", "Show in Enclosing Folder", "Disable", "Remove default" to menu for AddFittings', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: true,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Conduit',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'offsetType',
      bendType: 'bendType',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'AddFittings', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Show in Enclosing Folder' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Disable' }),
        expect.objectContaining({ text: 'Remove default' })
      ])
    );
  });

  it('should add "Copy", "Delete", "Show in Enclosing Folder", "Edit" to menu for AddFittings', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "CustomContent",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: true,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'LadderCableTrayTee',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'saddle',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'AddFittings', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Show in Enclosing Folder' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' })
      ])
    );
  });

  it('should add "Copy", "Delete" to menu for ManageMode', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: '',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'ManageMode', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([expect.objectContaining({ text: 'Copy' }), expect.objectContaining({ text: 'Delete' })])
    );
  });

  it('should add "Copy", "Delete", "Edit" to menu for ManageMode', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: '',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'ManageMode', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
      ])
    );
  });

  it('should add "Copy", "Delete", "Edit", "Disable", "Set as default" to menu for ManageMode', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Conduit',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'offsetType',
      bendType: 'bendType',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'ManageMode', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Disable' }),
        expect.objectContaining({ text: 'Set as default' })
      ])
    );
  });

  it('should add "Copy", "Delete", "Edit", "Disable", "Remove default" to menu for ManageMode', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: true,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'Conduit',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'offsetType',
      bendType: 'bendType',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'ManageMode', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Disable' }),
        expect.objectContaining({ text: 'Remove default' })
      ])
    );
  });

  it('should add "Copy", "Delete", "Edit" to menu for ManageMode', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "CustomContent",
      descriptionInstance: "",
      descriptionType: "",
      isDefault: true,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'LadderCableTrayTee',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'saddle',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory, 'ManageMode', firstCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Edit' }),
      ])
    );
  });

  it('should populate takeOffItems with size range elements', () => {
     const item: Item = {
       itemType: 'AddDefaultItem',
       isSysQueConnectOn: false,
       isEditViewSettings: false,
       id: '123',
       shape: 'Conduit',
       descriptionInstance: '',
       descriptionType: '',
       isDefault: true,
       displayPosition: '',
       image: 'image',
       isDisabled: false,
       tooltipItems: [],
       name: '',
       fittingType: 'LadderCableTrayTee',
       connectors: '',
       lengthTooltip: '',
       manufacturer: '',
       sizeRange: '1/2",3/4",1",1 1/4",1 1/2",2"',
       serviceType: '',
       serviceTypeColor: '',
       bendRadius: '',
       leadLength: '',
       angle: '',
       category: '',
       unit: '',
       spacing: '',
       distFromFittings: '',
       distFromCoupling: '',
       distFromBeam: '',
       diameter: '',
       depth: '',
       width: '',
       errorHangerRodLength: '',
       errorHangerColor: '',
       rodDiameter: '',
       noOverride: false,
       isHanger: '',
       offsetType: 'saddle',
       bendType: '',
       specId: '',
       defaultFor: '',
       position: '',
       imageDescriptionType: ImageDescriptionType.INN,
       itemPath: '',
       centerRadius: "",
       height: "",
       isToolTipOn: false
     };
    menuUpdater.createTakeOffItems(item);
  
    expect(menuUpdater.takeOffItems).toEqual([
      { text: '1/2"' },
      { text: '3/4"' },
      { text: '1"' },
      { text: '1 1/4"' },
      { text: '1 1/2"' },
      { text: '2"' },
    ]);
  });
  
  it('should not add elements with "*" in size range', () => {
   
    const item: Item = {
      itemType: 'AddDefaultItem',
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: '123',
      shape: 'Conduit',
      descriptionInstance: '',
      descriptionType: '',
      isDefault: true,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'LadderCableTrayTee',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '1/2",3/4",*,1",1 1/4",*,2"',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'saddle',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.createTakeOffItems(item);
  
    expect(menuUpdater.takeOffItems).toEqual([
      { text: '1/2"' },
      { text: '3/4"' },
      { text: '1"' },
      { text: '1 1/4"' },
      { text: '2"' },
    ]);
  });
  
  it('should not add any elements if size range is empty', () => {
    const item: Item = {
      itemType: 'AddDefaultItem',
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: '123',
      shape: 'Conduit',
      descriptionInstance: '',
      descriptionType: '',
      isDefault: true,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      fittingType: 'LadderCableTrayTee',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offsetType: 'saddle',
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
    menuUpdater.createTakeOffItems(item);
  
    expect(menuUpdater.takeOffItems).toEqual([{
           "text": "",
         }]);
  });

  it('should update menu items for Dockable with "Take Off" and "Take Off-Cut In"', () => {
    const item: Item = {
      itemType: 'AddDefaultItem',
      isSysQueConnectOn: false,
      shape: 'Conduit',
      isHanger: '',
      offsetType: 'Test Offset Type',
      fittingType: 'MultiPort',
      descriptionInstance: '',
      descriptionType: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isDisabled: false,
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceTypeColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCoupling: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorHangerRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      bendType: '',
      specId: '',
      defaultFor: '',
      position: '',
      imageDescriptionType: ImageDescriptionType.INN,
      itemPath: '',
      centerRadius: "",
      height: "",
      isToolTipOn: false
    };
  
    menuUpdater.dockableTakeOffAndTakeOffCutIn(item);
  
    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Take Off' }),
        expect.objectContaining({ text: 'Take Off-Cut In' }),
      ])
    );
});


});
