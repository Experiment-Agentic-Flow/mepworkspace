import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';
import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';

describe('Edit an existing custom item', () => {
  const _customItemPage = new CustomItemPage();
  const _customerHelper = new CustomerHelper();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _itemManagerPage = new ItemManagerPage();
  const _modalHelper = new ModalHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  let initialData = [
    CustomItemListsResources.CustomItemDescriptionInitial,
    CustomItemListsResources.CustomItemCatalogNumberInitial,
    CustomItemListsResources.CustomItemPriceInitial,
    CustomItemListsResources.CustomItemLaborInitial,
    CustomItemListsResources.CustomItemPriceLaborUnitInitial,
    CustomItemListsResources.CustomItemSizeOneInitial,
    CustomItemListsResources.CustomItemSizeTwoInitial,
    CustomItemListsResources.CustomItemSizeThreeInitial,
    CustomItemListsResources.CustomItemMaterialInitial,
    CustomItemListsResources.CustomItemMItemTypeInitial,
    CustomItemListsResources.CustomItemManufacturerInitial,
    CustomItemListsResources.CustomItemQuantityIsInitial,
  ];

  let editedData = [
    CustomItemListsResources.CustomItemDescriptionUpdated,
    CustomItemListsResources.CustomItemDCatalogNumberUpdated,
    CustomItemListsResources.CustomItemPriceUpdated,
    CustomItemListsResources.CustomItemLaborUpdated,
    CustomItemListsResources.CustomItemPriceLaborUnitUpdated,
    CustomItemListsResources.CustomItemSizeOneUpdated,
    CustomItemListsResources.CustomItemSizeTwoUpdated,
    CustomItemListsResources.CustomItemSizeThreeUpdated,
    CustomItemListsResources.CustomItemMaterialUpdated,
    CustomItemListsResources.CustomItemItemTypeUpdated,
    CustomItemListsResources.CustomItemManufacturerUpdated,
    CustomItemListsResources.CustomItemQuantityIsUpdated,
  ];

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _customItemPage.ClickItemLibraryBreadcrumb();
    await _itemManagerPage.ClickFirstItemListDisplayed();
    await _itemManagerPage.ClickDeleteButton();
    await browser.sleep(1000);
    await _itemManagerPage.ClickDeleteButtonPopup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Edit an existing custom item for United States companies', () => {
    it('should edit an existing custom item for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.EditItem(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        initialData,
        editedData
      );
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });

    it('should edit an existing custom item for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.EditItem(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        initialData,
        editedData
      );
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });
  });

  describe('Edit an existing custom item for Canada companies', () => {
    it('should edit an existing custom item for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.EditItem(CompanySettingsResources.CanadaCompanyMechanical, initialData, editedData);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });

    it('should edit an existing custom item for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.EditItem(CompanySettingsResources.CanadaCompanyElectrical, initialData, editedData);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });
  });

  describe('Edit an existing custom item for United Kingdom companies', () => {
    it('should edit an existing custom item for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.EditItem(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        initialData,
        editedData
      );
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      // NOTE: this column is missing and will be added back in at a later time - it's visible in Create Item and Edit Item
      // expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });

    it('should edit an existing custom item for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.EditItem(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        initialData,
        editedData
      );
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      // NOTE: this column is missing and will be added back in at a later time - it's visible in Create Item and Edit Item
      // expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });
  });

  describe('Edit an existing custom item for Switzerland companies', () => {
    it('should edit an existing custom item for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.EditItem(CompanySettingsResources.SwitzerlandCompanyMechanical, initialData, editedData);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });

    it('should edit an existing custom item for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.EditItem(CompanySettingsResources.SwitzerlandCompanyElectrical, initialData, editedData);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(
        CustomItemListsResources.CustomItemManufacturerUpdated
      );
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.CustomItemPriceUpdated);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.CustomItemLaborUpdated);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(
        CustomItemListsResources.CustomItemPriceLaborUnitUpdated
      );
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(
        CustomItemListsResources.CustomItemQuantityIsUpdated
      );
    });
  });
});
