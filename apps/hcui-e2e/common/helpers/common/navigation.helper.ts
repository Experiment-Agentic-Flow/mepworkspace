import { browser } from 'protractor/built';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { HeaderPage } from '../../../page-models/common/header.page';
import { CompanySettingsPage } from '../../../page-models/company-settings/company-settings.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { StateHandler } from '../../handlers/state-handler';
import { LogonHelper } from '../authentication/logon.helper';
import { CustomerHelper } from './customer.helper';

export class NavigationHelper {
  constructor() {
    this.CompanySettingsPage = new CompanySettingsPage();
    this.EstimatesPage = new EstimatesPage();
    this.HeaderPage = new HeaderPage();
    this.LogonHelper = new LogonHelper();
    this.StateHandler = new StateHandler();
  }

  CompanySettingsPage: CompanySettingsPage;
  EstimatesPage: EstimatesPage;
  HeaderPage: HeaderPage;
  LogonHelper: LogonHelper;
  StateHandler: StateHandler;

  public async DirectlyTo(page: string) {
    await browser.driver.get(browser.baseUrl + page);
  }

  public async CompanySettings(email: string, password: string) {
    try {
      await this.Logon();
      await this.LogonHelper.Logon(email, password);
      await this.StateHandler.SetEULACookie();
      await browser.sleep(5000);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async CreateEstimate(email?: string, password?: string, region?: string, industry?: string) {
    region == null ? await this.Estimates() : await this.EstimatesViaRegion(email, password, region, industry);
    await this.EstimatesPage.ClickCreateYourFirstEstimateButton();
  }

  public async EditEstimate(estimateName: string) {
    await this.DirectlyTo(PagesResources.Estimates);
    await this.EstimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await this.EstimatesPage.ClickElipsisIcon();
    await this.EstimatesPage.ClickEditButton();
  }

  public async Estimates() {
    await this.Logon();
    await this.LogonHelper.Logon(browser.params.regionLogin.email, browser.params.regionLogin.password);
    await this.StateHandler.SetEULACookie();
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.UnitedStatesCompanyMechanical);
  }

  public async EstimatesViaRegion(email: string, password: string, region: string, industry: string) {
    await this.CompanySettings(email, password);
    await this.CompanySettingsPage.ClickRegionSelectInput();
    await this.CompanySettingsPage.SelectValueFromRegionSelectInput(region);
    await this.CompanySettingsPage.ClickIndustrySelectInput();
    await this.CompanySettingsPage.SelectValueFromIndustrySelectInput(industry);
    await this.CompanySettingsPage.ClickContinueButton();
  }

  public async ItemManager() {
    await this.Estimates();
    await this.HeaderPage.ClickUserSettings();
    await this.HeaderPage.ClickItemManagerLink();
  }

  public async Logon() {
    await new LogonPage().GetPage(await browser.baseUrl);
  }

  public async LogonAndSetEulaCookie(email: string, password: string) {
    try {
      await this.Logon();
      await this.LogonHelper.Logon(email, password);
      await this.StateHandler.SetEULACookie();
      await browser.sleep(5000);
    } catch (e) {
      console.log('ERROR: ', e);
    }
  }

  public async Logout() {
    await this.HeaderPage.ClickUserSettings();
    await this.HeaderPage.ClickSignOutButton();
    await this.HeaderPage.ClickSignOutPopupButton();
  }
}
