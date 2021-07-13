import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { ItemManagerPage } from '../../../page-models/item-manager/item-manager.page';

describe('Rename an existing item list', () => {
  const _customerHelper = new CustomerHelper();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _itemManagerPage = new ItemManagerPage();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await browser.sleep(3000);
    }
  });

  afterEach(async () => {
    await _itemManagerPage.ClickFirstItemListDisplayed();
    await browser.sleep(3000);
    await _itemManagerPage.ClickDeleteButton();
    await browser.sleep(3000);
    await _itemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  afterAll(async () => {    
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Rename an existing item list for United States companies', () => {
    it('should rename an existing item list for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });

    it('should rename an existing item list for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });
  });

  describe('Rename an existing item list for Canada companies', () => {
    it('should rename an existing item list for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });

    it('should rename an existing item list for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });
  });

  describe('Rename an existing item list for United Kingdom companies', () => {
    it('should rename an existing item list for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });

    it('should rename an existing item list for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });
  });

  describe('Rename an existing item list for Switzerland companies', () => {
    it('should rename an existing item list for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });

    it('should rename an existing item list for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.RenameItemList(ItemManagerResources.ItemList, ItemManagerResources.ItemListEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllItemListDisplayedText(0)).toBe(ItemManagerResources.ItemListEdited);
    });
  });
});
