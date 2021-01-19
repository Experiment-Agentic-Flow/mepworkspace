import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as CustomItemListsResources from '../../../../common/resources/estimates/estimate-setup/item-lists/custom-item-lists.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { LaborPage } from '../../../../page-models/estimates/closeout/labor/labor.page';
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';

describe('Item Manager drilldown search for empty custom item in graphical takeoff', () => {
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonAndSetEulaCookie(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
    }
  });

  afterEach(async () => {
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item and drill down to empty search for it in graphical takeoff for United States companies', () => {
    it('should create custom item and drill down to empty search for it in graphical takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in graphical takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in graphical takeoff for Canada companies', () => {
    it('should create custom item and drill down to empty search for it in graphical takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in graphical takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.CanadaCompanyElectrical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in graphical takeoff for United Kingdom companies', () => {
    it('should create custom item and drill down to empty search for it in graphical takeoff for United Kingdom Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in graphical takeoff for United Kingdom Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });

  describe('Create custom item and drill down to empty search for it in graphical takeoff for Switzerland companies', () => {
    it('should create custom item and drill down to empty search for it in graphical takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });

    it('should create custom item and drill down to empty search for it in graphical takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await browser.sleep(2000);
      await _itemManagerHelper.DrilldownEmptyItemsSearchGraphicalTakeoff(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        _estimate,
        CustomItemListsResources.Graphical
      );
      await browser.sleep(2000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });
      await browser.sleep(2000);

      expect(await new SearchPage().ReturnCategoryFilterText()).toBe('');
      expect(await new SearchPage().ReturnBeginSearchTitle()).toBe('Begin Your Search');
      expect(await new SearchPage().ReturnBeginYourSearchMessage()).toBe('Use a keyword to begin searching');
    });
  });
});
