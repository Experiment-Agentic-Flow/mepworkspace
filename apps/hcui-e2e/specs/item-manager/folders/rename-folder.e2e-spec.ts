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

describe('Rename an existing folder', () => {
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
    }
  });

  afterEach(async () => {
    await _itemManagerPage.ClickFirstFolderDisplayed();
    await browser.sleep(3000);
    await _itemManagerPage.ClickDeleteButton();
    await browser.sleep(3000);
    await _itemManagerPage.ClickDeleteButtonPopup();
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Rename an existing folder for United States companies', () => {
    it('should rename an existing folder for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });

    it('should rename an existing folder for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);

      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });
  });

  describe('Rename an existing folder for Canada companies', () => {
    it('should rename an existing folder for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });

    it('should rename an existing folder for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });
  });

  describe('Rename an existing folder for United Kingdom companies', () => {
    it('should rename an existing folder for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });

    it('should rename an existing folder for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });
  });

  describe('Rename an existing folder for Switzerland companies', () => {
    it('should rename an existing folder for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });

    it('should rename an existing folder for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);

      await _itemManagerHelper.RenameFolder(ItemManagerResources.Folder, ItemManagerResources.FolderEdited);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _itemManagerPage.ReturnAllFolderNameDisplayedText(0)).toBe(ItemManagerResources.FolderEdited);
    });
  });
});
