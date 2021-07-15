import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';

describe('Item Manager drilldown with empty custom item in fullscreen takeoff', () => {
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();
  const _searchPage = new SearchPage();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await browser.sleep(3000);
    }
  }); 

  afterEach(async () => {
    await _itemManagerHelper.Cleanup();
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await _itemManagerHelper.Cleanup();
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for United States companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.USMech,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.USElec,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for Canada companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.CAMech,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.CAElec,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for United Kingdom companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for United Kingdom Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.UKMech,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for United Kingdom Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UKElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.UKElec,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for Switzerland companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHMech);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.CHMech,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CHElec);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.CHElec,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await _searchPage.ReturnCategoryFilterText()).toBe('');
      expect(await _searchPage.ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await _searchPage.ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });
});
