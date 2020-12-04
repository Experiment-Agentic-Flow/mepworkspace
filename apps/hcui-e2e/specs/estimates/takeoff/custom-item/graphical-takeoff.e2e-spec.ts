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

describe('Custom item in graphical takeoff', () => {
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
    await _itemManagerHelper.DeleteFirstItemListDisplayed();
    await _itemManagerHelper.DeleteFirstFolderDisplayed();
    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item in graphical takeoff for United States companies', () => {
    it('should create custom item in graphical takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USMG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.USMG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.USMG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USMG_ProjectTotal);
    });

    it('should create custom item in graphical takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USEG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.USEG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.USEG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USEG_ProjectTotal);
    });
  });

  describe('Create custom item in graphical takeoff for Canada companies', () => {
    it('should create custom item in graphical takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAMG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.CAMG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.CAMG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAMG_ProjectTotal);
    });

    it('should create custom item in graphical takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.CanadaCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAEG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.CAEG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.CAEG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAEG_ProjectTotal);
    });
  });

  describe('Create custom item in graphical takeoff for United Kingdom companies', () => {
    it('should create custom item in graphical takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.UKMG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.UKMG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.UKMG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.UKMG_ProjectTotal);
    });

    fit('should create custom item in graphical takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.UKEG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.UKEG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.UKEG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.UKEG_ProjectTotal);
    });
  });

  describe('Create custom item in graphical takeoff for Switzerland companies', () => {
    it('should create custom item in graphical takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.SWMG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.SWMG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.SWMG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.SWMG_ProjectTotal);
    });

    it('should create custom item in graphical takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.GraphicalTakeoffWithCustomItems(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.SWEG_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.SWEG_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.SWEG_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.SWEG_ProjectTotal);
    });
  });
});
