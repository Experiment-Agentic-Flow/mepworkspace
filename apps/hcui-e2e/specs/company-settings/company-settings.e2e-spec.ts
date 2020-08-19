import { browser } from 'protractor';
import { CustomerHelper } from '../../common/helpers/common/customer.helper';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { CompanySettingsHelper } from '../../common/helpers/company-settings/company-settings.helper';
import * as CompanySettingsResources from '../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { HeaderPage } from '../../page-models/common/header.page';
import { CompanySettingsPage } from '../../page-models/company-settings/company-settings.page';

describe('Change Company Settings', () => {
  const _companySettingsHelper = new CompanySettingsHelper();
  const _navigationHelper = new NavigationHelper();
  const _companySettingsPage = new CompanySettingsPage();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await _navigationHelper.LogonAndSetEulaCookie(
        browser.params.regionLogin.email,
        browser.params.regionLogin.password
      );
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Customers);
      await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
    }
  });

  beforeEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Customers);
    await browser.sleep(5000);
  });

  describe('Canada Electrical change industry to Mechanical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(
        CompanySettingsResources.CanadaCompanyElectrical,
        CompanySettingsResources.Mechanical
      );
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });
  
  describe('Canada Mechanical change industry to Electrical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(
        CompanySettingsResources.CanadaCompanyMechanical,
        CompanySettingsResources.Electrical
      );
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });  

  describe('Switzerland Electrical change industry to Mechanical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(
        CompanySettingsResources.SwitzerlandCompanyElectrical,
        CompanySettingsResources.Mechanical
      );
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });
  
  describe('Switzerland Mechanical change industry to Electrical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(
        CompanySettingsResources.SwitzerlandCompanyMechanical,
        CompanySettingsResources.Electrical
      );
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });  

  describe('US Electrical change industry to Mechanical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(
        CompanySettingsResources.UnitedStatesCompanyElectrical,
        CompanySettingsResources.Mechanical
      );
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });

  describe('US Mechanical change industry to Electrical', () => {
    it('should enable the save button', async () => {
      await _companySettingsHelper.ChangeIndustry(
        CompanySettingsResources.UnitedStatesCompanyMechanical,
        CompanySettingsResources.Electrical
      );
      expect(await _companySettingsPage.IsSaveButtonEnabled()).toBe(true);
    });
  });  
});
