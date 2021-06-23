import { browser } from 'protractor';
import { Estimate } from '../../../../common/data-setup/estimates/estimate';
import { AllElectricalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/all-electrical-item-lists';
import { MechanicalItemLists } from '../../../../common/data-setup/estimates/estimate-setup/item-lists/mechanical-item-lists';
import { ElectricalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/electrical-systems';
import { MechanicalSystems } from '../../../../common/data-setup/estimates/estimate-setup/systems/mechanical-systems';
import { ScreenshotHandler } from '../../../../common/handlers/screenshot-handler';
import { CustomerHelper } from '../../../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../../../common/helpers/common/navigation.helper';
import { SystemsHelper } from '../../../../common/helpers/estimates/estimate-setup/systems/systems.helper';
import { ItemManagerHelper } from '../../../../common/helpers/item-manager/item-manager.helper';
import * as CompanySettingsResources from '../../../../common/resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../../../../common/resources/estimates/estimate-setup/systems/systems.resources.json';
import * as PagesResources from '../../../../common/resources/pages/pages.resources.json';
import { SystemsValidation } from '../../../../common/validation/estimates/estimate-setup/systems/systems.validation';
import { HeaderPage } from '../../../../page-models/common/header.page';
import { SystemsPage } from '../../../../page-models/estimates/estimate-setup/systems/systems.page';

describe('Systems', () => {
  const _allElectricalItemLists = new AllElectricalItemLists();
  const _customerHelper = new CustomerHelper();
  const _electricalSystems = new ElectricalSystems();
  const _estimate = new Estimate();
  const _itemManagerHelper = new ItemManagerHelper();
  const _mechanicalItemLists = new MechanicalItemLists();
  const _mechanicalSystems = new MechanicalSystems();
  const _navigationHelper = new NavigationHelper();
  const _screenshotHandler = new ScreenshotHandler();
  const _systemsHelper = new SystemsHelper();
  const _systemsValidation = new SystemsValidation();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
      await browser.sleep(3000);
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await browser.sleep(3000);
    }
  });
  
  beforeEach(async () => {
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  afterAll(async () => {    
    await browser.sleep(3000);
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(3000);
  });

  describe('Canada', () => {
    it('Mechanical System', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      await _systemsValidation.System(
        CompanySettingsResources.Mechanical,
        _mechanicalSystems.Systems,
        _electricalSystems.Systems
      );
    });

    it('Mechanical Item List', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      await _systemsValidation.ItemList(
        CompanySettingsResources.Mechanical,
        _mechanicalItemLists.ItemLists,
        _allElectricalItemLists.ItemLists
      );
    });

    it('should create a custom system for Canada Mechanincal Company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.CAMech);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _systemsHelper.AddCustomSystem(
        CompanySettingsResources.Canada,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.CustomSystem
      );
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SystemsPage().ReturnCustomSystemText(SystemsResources.CustomSystem)).toBe(
        SystemsResources.CustomSystem
      );
    });
  });

  describe('United States', () => {
    it('Mechanical System', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _systemsHelper.EstimateSetupForNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate
      );
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      await _systemsValidation.System(
        CompanySettingsResources.Mechanical,
        _mechanicalSystems.Systems,
        _electricalSystems.Systems
      );
    });

    it('Mechanical Item List', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _systemsHelper.AddNewSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.SanitaryVent
      );
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      await _systemsValidation.ItemList(
        CompanySettingsResources.Mechanical,
        _mechanicalItemLists.ItemLists,
        _allElectricalItemLists.ItemLists
      );
    });

    it('should create a custom system for United States Mechanincal Company', async () => {
      await _customerHelper.ChooseYourCompany(CompanySettingsResources.USMech);
      await browser.sleep(3000);
      await _itemManagerHelper.Cleanup();
      await browser.sleep(3000);
      await _systemsHelper.AddCustomSystem(
        CompanySettingsResources.UnitedStates,
        CompanySettingsResources.Mechanical,
        _estimate,
        SystemsResources.CustomSystem
      );
      await browser.sleep(3000);

      await browser.takeScreenshot().then((png) => {
        _screenshotHandler.writeScreenShot(png);
      });

      expect(await new SystemsPage().ReturnCustomSystemText(SystemsResources.CustomSystem)).toBe(
        SystemsResources.CustomSystem
      );
    });
  });
});
