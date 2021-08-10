import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';

describe('Edit an existing custom item', () => {
  const _customItemPage = new CustomItemPage();
  const _customerHelper = new CustomerHelper();
  const _itemManagerHelper = new ItemManagerHelper();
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
    CustomItemListsResources.CustomItemCatalogNumberUpdated,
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
    if (!(await _customerHelper.AreYouOnTheCustomersPage())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  afterAll(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Edit an existing custom item for United States companies', () => {
    it('should edit an existing custom item for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.USMech, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.USElec, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.CAMech, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.CAElec, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.UKMech, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.UKElec, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.CHMech, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.EditItem(CompanySettingsResources.CHElec, initialData, editedData);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(
        CustomItemListsResources.CustomItemCatalogNumberUpdated
      );
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(
        CustomItemListsResources.CustomItemDescriptionUpdated
      );
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.CustomItemSizeUpdated);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.CustomItemMaterialUpdated);
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.CustomItemItemTypeUpdated);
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
