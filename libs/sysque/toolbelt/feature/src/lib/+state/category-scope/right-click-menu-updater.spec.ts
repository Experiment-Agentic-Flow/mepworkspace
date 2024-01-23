import { RightClickMenuUpdater } from './right-click-menu-updater';

describe('MenuUpdater', () => {
  let menuUpdater: RightClickMenuUpdater;

  beforeEach(() => {
    menuUpdater = new RightClickMenuUpdater();
  });

  it('should add "Take Off" to menu items', () => {
    const defaultCategory = "Conduit";
    const item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: true,
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Take Off' })
      ])
    );
  });

  it('should add "Copy", "Edit" and "Download latest fitting" to menu items', () => {
    const defaultCategory = "Conduit";
    const item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      isEditViewSettings: false,
      id: "123",
      shape: "Conduit"
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.menuItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Edit' }),
        expect.objectContaining({ text: 'Download latest fitting' })
      ])
    );
  });

  it('should add "Copy", "Take Off", "Take Off-Cut In" to menu items', () => {
    const defaultCategory = "Conduit";
    const item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isHanger: null,
      offSetType: "Test Offset Type",
      fittingType: "MultiPort"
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
    const item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isEnabled: false,
      isEditViewSettings: false,
      fittingType: "MultiPort",
      bendType: null,
      isDefault: false,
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
    const item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Assemblies",
      isHanger: true,
      isEnabled: false,
      isEditViewSettings: false,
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
});