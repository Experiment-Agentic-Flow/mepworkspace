import { RightClickMenuUpdater } from './right-click-menu-updater';
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

describe('MenuUpdater', () => {
  let menuUpdater: RightClickMenuUpdater;

  beforeEach(() => {
    menuUpdater = new RightClickMenuUpdater();
  });

  it('should add "Take Off" to menu items', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: true,
      description: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      isHanger: '',
      offSetType: '',
      bendType: ''
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Take Off' })
      ])
    );
  });

  it('should add "Copy", "Edit" and "Download Latest Fitting" to menu items', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      description: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: '',
      bendType: ''
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Download Latest Fitting' })
      ])
    );
  });

  it('should add "Copy", "Take Off", "Take Off-Cut In" to menu items', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isHanger: '',
      offSetType: "Test Offset Type",
      fittingType: "MultiPort",
      description: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: 'image',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isEditViewSettings: false,
      bendType: ''
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Take Off' }),
        expect.objectContaining({ text: 'Take Off-Cut In' })
      ])
    );
  });

  it('should add "Edit", "Delete", "Set as default", "Disable" to menu items for other shape', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isEnabled: false,
      isEditViewSettings: false,
      fittingType: "MultiPort",
      bendType: '',
      isDefault: false,
      description: '',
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: ''
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Set as default' }),
        expect.objectContaining({ text: 'Disable' })
      ])
    );
  });

  it('should add "Take Off as MultiRack Hanger", "Place Hanger", "Delete" to menu items for a selected shape', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Assemblies",
      isHanger: 'true',
      isEnabled: false,
      isEditViewSettings: false,
      description: '',
      id: '',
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
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      offSetType: '',
      bendType: ''
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Take Off as MultiRack Hanger' }),
        expect.objectContaining({ text: 'Place Hanger' }),
        expect.objectContaining({ text: 'Delete' })
      ])
    );
  });

  it('should add "Copy", "Delete" and "Download Latest Fitting" to menu items', () => {
    const defaultCategory = "Conduit";
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit",
      description: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
      unit: '',
      spacing: '',
      distFromFittings: '',
      distFromCouplings: '',
      distFromBeam: '',
      diameter: '',
      depth: '',
      width: '',
      errorRodLength: '',
      errorHangerColor: '',
      rodDiameter: '',
      noOverride: false,
      isHanger: '',
      offSetType: '',
      bendType: ''
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Delete' }),
        expect.objectContaining({ text: 'Download Latest Fitting' })
      ])
    );
  });
});