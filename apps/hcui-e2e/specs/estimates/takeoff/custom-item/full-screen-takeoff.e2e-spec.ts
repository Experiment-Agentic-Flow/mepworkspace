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

describe('Custom item in full screen takeoff', () => {
  const _customerHelper = new CustomerHelper();
  const _estimate = new Estimate();
  const _estimatesHelper = new EstimatesHelper();
  const _headerPage = new HeaderPage();
  const _itemManagerHelper = new ItemManagerHelper();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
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
    await _estimatesHelper.DeleteEstimate(_estimate.EstimateName);

    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item in full screen takeoff for United States companies', () => {
    it('should create custom item in full screen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USMF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.USMF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.USMF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USMF_ProjectTotal);
    });

    it('should create custom item in full screen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.USEF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.USEF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.USEF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.USEF_ProjectTotal);
    });
  });

  describe('Create custom item in full screen takeoff for Canada companies', () => {
    it('should create custom item in full screen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.CAMF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAMF_ProjectTotal);
    });

    it('should create custom item in full screen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.CanadaCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.CAEF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.CAEF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.CAEF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.CAEF_ProjectTotal);
    });
  });

  describe('Create custom item in full screen takeoff for United Kingdom companies', () => {
    it('should create custom item in full screen takeoff for UK Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.UKMF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.UKMF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.UKMF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.UKMF_ProjectTotal);
    });

    it('should create custom item in full screen takeoff for UK Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.UKEF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.UKEF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.UKEF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.UKEF_ProjectTotal);
    });
  });

  describe('Create custom item in full screen takeoff for Switzerland companies', () => {
    it('should create custom item in full screen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.SWMF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.SWMF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.SWMF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.SWMF_ProjectTotal);
    });

    it('should create custom item in full screen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.FullScreenTakeoffWithCustomItems(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // Total Hours
      expect(await new LaborPage().ReturnTotalHoursInFooterValue()).toBe(CustomItemListsResources.SWEF_TotalHours);
      // Total Labor Cost
      expect(await new LaborPage().ReturnTotalLaborCostInFooterValue()).toBe(CustomItemListsResources.SWEF_TotalLaborCost);
      // Total Labor Hours
      expect(await new LaborPage().ReturnTotalLaborHoursInFooterValue()).toBe(CustomItemListsResources.SWEF_TotalLaborHours);
      // Project Total
      expect(await new LaborPage().ReturnProjectTotalInFooterValue()).toBe(CustomItemListsResources.SWEF_ProjectTotal);
    });
  });
});
