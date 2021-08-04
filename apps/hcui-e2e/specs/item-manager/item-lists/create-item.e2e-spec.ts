import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import { ModalHelper } from '../../../common/helpers/item-manager/modal.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';

describe('Create new item', () => {
  const _customItemPage = new CustomItemPage();
  const _customerHelper = new CustomerHelper();
  const _itemManagerHelper = new ItemManagerHelper();
  const _leftHandMenuPage = new LeftHandMenuPage();
  const _modalHelper = new ModalHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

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

  describe('Create new item for United States companies', () => {
    it('should create new item under item list for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.USMech,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });
      
      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });

    it('should create new item under item list for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.USElec,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });
  });

  describe('Create new item for Canada companies', () => {
    it('should create new item under item list for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CAMech,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });

    it('should create new item under item list for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CAElec,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });
  });

  describe('Create new item for United Kingdom companies', () => {
    it('should create new item under item list for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UKMech,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });
      
      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });

    it('should create new item under item list for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.UKElec,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });
  });

  describe('Create new item for Switzerland companies', () => {
    it('should create new item under item list for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CHMech,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });

    it('should create new item under item list for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.Cleanup();
      await _leftHandMenuPage.ClickMyContentLink();
      await _itemManagerHelper.DisplayAddNewItemListModal();
      await _modalHelper.AddNewItemList(CustomItemListsResources.ItemList);
      await _itemManagerHelper.CreateCustomItem(
        CompanySettingsResources.CHElec,
        CustomItemListsResources.ItemDescription,
        CustomItemListsResources.Price,
        CustomItemListsResources.Labor,
        CustomItemListsResources.PriceLaborUnit,
        CustomItemListsResources.SizeOne,
        CustomItemListsResources.SizeTwo,
        CustomItemListsResources.SizeThree,
        CustomItemListsResources.Material,
        CustomItemListsResources.ItemType,
        CustomItemListsResources.Manufacturer,
        CustomItemListsResources.LengthBased,
        null,
        CustomItemListsResources.CustomItemCatalogNumberInitial
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetCatalogNumberDisplayedText()).toBe(CustomItemListsResources.CustomItemCatalogNumberInitial);
      expect(await _customItemPage.GetItemDescriptionDisplayedText()).toBe(CustomItemListsResources.ItemDescription);
      expect(await _customItemPage.GetSizeDisplayedText()).toBe(CustomItemListsResources.SizeDisplayed);
      expect(await _customItemPage.GetMaterialDisplayedText()).toBe(CustomItemListsResources.Material);      
      expect(await _customItemPage.GetItemTypeDisplayedText()).toBe(CustomItemListsResources.ItemType);      
      expect(await _customItemPage.GetManufacturerDisplayedText()).toBe(CustomItemListsResources.Manufacturer);
      expect(await _customItemPage.GetPriceDisplayedText()).toBe(CustomItemListsResources.Price);
      expect(await _customItemPage.GetLaborDisplayedText()).toBe(CustomItemListsResources.Labor);
      expect(await _customItemPage.GetPriceLaborUnitDisplayedText()).toBe(CustomItemListsResources.PriceLaborUnit);
      expect(await _customItemPage.GetQuantityIsDisplayedText()).toBe(CustomItemListsResources.LengthBased);
    });
  });
});
