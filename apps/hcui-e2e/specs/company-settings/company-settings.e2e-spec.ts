import { browser } from 'protractor';
import { ScreenshotHandler } from '../../common/handlers/screenshot-handler';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import { ItemManagerHelper } from '../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CompanySettingsPage } from '../../page-models/company-settings/company-settings.page';

describe('Change Company Settings', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _companySettingsPage = new CompanySettingsPage();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  beforeEach(async () => {
    await _itemManagerHelper.Cleanup();
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Canada Electrical change industry to Mechanical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(CompanySettingsResources.CAElec, CompanySettingsResources.Mechanical);
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });

  describe('Canada Mechanical change industry to Electrical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(CompanySettingsResources.CAMech, CompanySettingsResources.Electrical);
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });

  describe('Switzerland Electrical change industry to Mechanical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(CompanySettingsResources.CHElec, CompanySettingsResources.Mechanical);
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });

  describe('Switzerland Mechanical change industry to Electrical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(CompanySettingsResources.CHMech, CompanySettingsResources.Electrical);
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });

  describe('US Electrical change industry to Mechanical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(CompanySettingsResources.USElec, CompanySettingsResources.Mechanical);
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });

  describe('US Mechanical change industry to Electrical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(CompanySettingsResources.USMech, CompanySettingsResources.Electrical);
      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });
});
