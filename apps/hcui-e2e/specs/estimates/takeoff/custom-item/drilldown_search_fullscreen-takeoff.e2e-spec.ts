import { browser } from 'protractor/built';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../../../common/helpers/estimates/estimates.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { SearchPage } from '../../../../page-models/estimates/takeoff/search.page';

describe('Item Manager drilldown search for custom item in fullscreen takeoff', () => {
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
    for (let i = 0; i < 4; i++) {
      await _itemManagerHelper.DeleteFirstItemListDisplayed();
      await browser.sleep(1000);
    }

    for (let i = 0; i < 5; i++) {
      await _itemManagerHelper.DeleteFirstFolderDisplayed();
      await browser.sleep(1000);
    }

    await new EstimatesHelper().DeleteEstimate(_estimate.EstimateName);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
  });

  describe('Create custom item and drill down to search for it in fullscreen takeoff for United States companies', () => {
    it('should create custom item and drill down to search for it in fullscreen takeoff for US Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });

    it('should create custom item and drill down to search for it in fullscreen takeoff for US Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });
  });

  describe('Create custom item and drill down to search for it in fullscreen takeoff for Canada companies', () => {
    it('should create custom item and drill down to search for it in fullscreen takeoff for Canada Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.CanadaCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });

    it('should create custom item and drill down to search for it in fullscreen takeoff for Canada Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CanadaCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.CanadaCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });
  });

  describe('Create custom item and drill down to search for it in fullscreen takeoff for United Kingdom companies', () => {
    it('should create custom item and drill down to search for it in fullscreen takeoff for United Kingdom Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.UnitedKingdomCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });

    it('should create custom item and drill down to search for it in fullscreen takeoff for United Kingdom Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.UnitedKingdomCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.UnitedKingdomCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });
  });

  describe('Create custom item and drill down to search for it in fullscreen takeoff for Switzerland companies', () => {
    it('should create custom item and drill down to search for it in fullscreen takeoff for Switzerland Mechanical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyMechanical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });

    it('should create custom item and drill down to search for it in fullscreen takeoff for Switzerland Electrical company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.SwitzerlandCompanyElectrical);
      await browser.sleep(1000);
      await _itemManagerHelper.DrilldownSearchFullscreenTakeoff(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        _estimate
      );
      await browser.sleep(1000);
      await browser.takeScreenshot().then(png => {
        _screenshotHandler.writeScreenShot(png);
      });

      // first breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('Folder5')).toBe('Folder5');
      // second breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyInactiveBreadcrumb('F5L1Folder1')).toBe('F5L1Folder1');
      // third breadbrumb
      expect(await new SearchPage().ReturnNameOfAnyActiveBreadcrumb()).toBe('F5F1L2List3');
      // Item Description
      expect(await new SearchPage().ReturnItemDescription()).toBe('Custom Item1F5F1L2List3');
    });
  });
});
