import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';
import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';

export class ItemManagerHelper {
  constructor() {
    this.ItemManagerPage = new ItemManagerPage();
    this.CustomItemPage = new CustomItemPage();
  }

  ItemManagerPage: ItemManagerPage;
  CustomItemPage: CustomItemPage;

  public async CreateCustomItem(
    region,
    ItemDescription,
    Price,
    Labor,
    PriceLaborUnit,
    SizeOne,
    SizeTwo,
    SizeThree,
    Material,
    ItemType,
    Manufacturer,
    QuantityIs
  ) {
    await this.ItemManagerPage.ClickFirstItemListDisplayed();
    await this.CustomItemPage.ClickCreateItemButton();
    await this.CustomItemPage.EnterValueInItemDescriptionTextbox(ItemDescription);
    await this.CustomItemPage.EnterValueInPriceTextbox(Price);
    await this.CustomItemPage.EnterValueInLaborTextbox(Labor);
    await this.CustomItemPage.EnterValueInPriceLaborUnitTextbox(PriceLaborUnit);
    
    switch (region) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.UnitedStatesCompanyElectrical:
      case CompanySettingsResources.CanadaCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        await this.CustomItemPage.EnterValueInSizeOneTextbox(SizeOne);
        await this.CustomItemPage.EnterValueInSizeTwoTextbox(SizeTwo);
        await this.CustomItemPage.EnterValueInSizeThreeTextbox(SizeThree);
        break;
      default:
        break;
    }

    switch (region) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyMechanical:
        await this.CustomItemPage.EnterValueInMaterialTextbox(Material);
        break;
      default:
        break;
    }
    
    switch (region) {
      case CompanySettingsResources.UnitedStatesCompanyMechanical:
      case CompanySettingsResources.UnitedStatesCompanyElectrical:
      case CompanySettingsResources.CanadaCompanyMechanical:
      case CompanySettingsResources.CanadaCompanyElectrical:
      case CompanySettingsResources.UnitedKingdomCompanyMechanical:
      case CompanySettingsResources.UnitedKingdomCompanyElectrical:
        await this.CustomItemPage.EnterValueInItemTypeTextbox(ItemType);
        break;
      default:
        break;
    }

    await this.CustomItemPage.EnterValueInManufacturerTextbox(Manufacturer);
    await this.CustomItemPage.ClickQuantityIsSelectorDropdown();
    
    if (QuantityIs === CustomItemListsResources.LengthBased) {
      await this.CustomItemPage.SelectLengthBased();
    } else {
      await this.CustomItemPage.SelectCountBased();
    }

    await this.CustomItemPage.ClickCreateButtonOnSlidout();
    await this.CustomItemPage.ClickCreateItemButton();
  }

  public async DisplayAddNewFolderModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await this.ItemManagerPage.ClickAddNewFolderButton();
  }

  public async DisplayAddNewItemListModal() {
    await this.ItemManagerPage.ClickAddNewButton();
    await this.ItemManagerPage.ClickAddNewItemListButton();
  }

  public async DisplayAddNewTakeoffListModal() {
    await this.ItemManagerPage.ClickAddNewTakeoffListButton();
    await this.ItemManagerPage.ClickAddNewButtonOldId();
  }
}
