import { MenuUpdater } from './menu-updater';

describe('MenuUpdater', () => {
  let menuUpdater: MenuUpdater;

  beforeEach(() => {
    menuUpdater = new MenuUpdater();
  });

  it('should add "Copy" and "Duplicate" to defaultItems', () => {
    const defaultCategory = "Conduit";
    const item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' })
      ])
    );
  });

  it('should add "Copy" to defaultItems', () => {
    const defaultCategory = "Conduit";
    const item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      Shape: "Conduit"
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' })
      ])
    );
  });

  it('should add "Remove default" to defaultItems', () => {
    const defaultCategory = "Conduit";
    const item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      isEnabled: false,
      isEditViewSettings: true,
      fittingType: "MultiPort",
      bendType: "Test Bend Type",
      isDefault: true
    };
    menuUpdater.menuItemsUpdate(item, defaultCategory);

    expect(menuUpdater.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Remove default' })
      ])
    );
  });
});