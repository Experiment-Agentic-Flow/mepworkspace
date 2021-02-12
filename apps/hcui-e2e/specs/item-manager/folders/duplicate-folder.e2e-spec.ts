import { browser } from 'protractor/built';
import { ScreenshotHandler } from '../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as ItemManagerResources from '../../../common/resources/item-manager/item-manager.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../page-models/common/header.page';
import { CustomItemPage } from '../../../page-models/item-manager/item-library/custom-item.page';
import { ModalPage } from '../../../page-models/item-manager/modal.page';

describe('Duplicate Folder Name', () => {
  const _customItemPage = new CustomItemPage();
  const _customerHelper = new CustomerHelper();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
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
    await new ModalPage().ClickCancelButton();
    await browser.sleep(1000);
    await _itemManagerHelper.DeleteFirstFolderDisplayed();
    await browser.sleep(1000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create a duplicate folder name for United States companies', () => {
    it('should create a duplicate folder name for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });

    it('should create a duplicate folder name for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });
  });

  describe('Create a duplicate folder name for Canada companies', () => {
    it('should create a duplicate folder name for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });

    it('should create a duplicate folder name for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });
  });

  describe('Create a duplicate folder name for United Kingdom companies', () => {
    it('should create a duplicate folder name for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });

    it('should create a duplicate folder name for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });
  });

  describe('Create a duplicate folder name for Switzerland companies', () => {
    it('should create a duplicate folder name for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });

    it('should create a duplicate folder name for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.CreateDuplicateFolder(ItemManagerResources.Folder);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _customItemPage.GetDuplicateFolderText()).toBe(ItemManagerResources.DuplicateFolderError);
    });
  });
});
