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

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await _itemManagerHelper.Cleanup();
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for United States companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for Canada companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.CanadaCompanyElectrical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for United Kingdom companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for United Kingdom Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for United Kingdom Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in fullscreen takeoff for Switzerland companies', () => {
    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in fullscreen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await _itemManagerHelper.Cleanup();
      await _itemManagerHelper.DrilldownEmptyItemsSearchFullscreenlTakeoff(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        _estimate
      );

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });
});
