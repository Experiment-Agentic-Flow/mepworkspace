import { browser } from 'protractor/built';
import * as CompanySettingsResources from '../../../common/resources/company-settings/company-settings.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { HeaderPage } from '../../../page-models/common/header.page';
import { MenuPage } from '../../../page-models/common/menu.page';
import { CompanySettingsPage } from '../../../page-models/company-settings/company-settings.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { StateHandler } from '../../handlers/state-handler';
import { LogonHelper } from '../authentication/logon.helper';
import { CustomerHelper } from './customer.helper';
import { LeftHandMenuPage } from '../../../page-models/common/left-hand-menu.page';

export class NavigationHelper {
  constructor() {
    this.CompanySettingsPage = new CompanySettingsPage();
    this.EstimatesPage = new EstimatesPage();
    this.HeaderPage = new HeaderPage();
    this.MenuPage = new MenuPage();
    this.LeftHandMenuPage = new LeftHandMenuPage();
    this.LogonHelper = new LogonHelper();
    this.StateHandler = new StateHandler();
  }

  CompanySettingsPage: CompanySettingsPage;
  EstimatesPage: EstimatesPage;
  HeaderPage: HeaderPage;
  MenuPage: MenuPage;
  LeftHandMenuPage: LeftHandMenuPage;
  LogonHelper: LogonHelper;
  StateHandler: StateHandler;

  public async DirectlyTo(page: string) {
    await browser.driver.get(browser.baseUrl + page);
    await browser.sleep(2000);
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
    await browser.sleep(500);
    await this.EstimatesPage.EnterValueInFilterEstimatesTextbox(estimateName);
    await browser.sleep(500);
    await this.EstimatesPage.ClickElipsisIcon();
    await browser.sleep(500);
    await this.EstimatesPage.ClickEditButton();
    await browser.sleep(500);
  }

  public async Estimates() {
    await this.LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    await browser.sleep(3000);
    await new CustomerHelper().ChooseYourCompany(CompanySettingsResources.USMech);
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
    await this.LeftHandMenuPage.ClickMyContentLink();
  }

  public async Logon() {
    await new LogonPage().GetPage(await browser.baseUrl);
    await browser.sleep(3000);
  }

  public async LogonToSite(email: string, password: string) {
    try {
      await this.Logon();
      await browser.sleep(3500);
      await this.LogonHelper.Logon(email, password);
      await browser.sleep(5000);
    } catch (e) {
      console.log('ERROR: ', e);
    }
    await browser.sleep(3000);
  }

  public async Logout() {
    await this.HeaderPage.ClickUserSettings();
    await this.HeaderPage.ClickSignOutButton();
    await this.HeaderPage.ClickSignOutPopupButton();
  }

  public async NavigateToEstimates() {
    await this.MenuPage.ClickEstimatesMenu();
  }
  
  public async NavigateToDrawings() {
    await this.MenuPage.ClickDrawingsMenu();
  }

  public async NavigateToTakeoff() {
    await this.MenuPage.ClickTakeoffMenu();
  }

  public async NavigateToSummary() {
    await this.MenuPage.ClickSummaryMenu();
    await browser.sleep(5000);
  }

  public async NavigateToCloseout() {
    await this.MenuPage.ClickCloseoutMenu();
  }

  public async NavigateToLabor() {
    await this.MenuPage.ClickLaborMenu();
  }

  public async NavigateToRentalEquipment() {
    await this.MenuPage.ClickRentalEquipmentMenu();
  }

  public async NavigateToGeneralExpenses() {
    await this.MenuPage.ClickGeneralExpensesMenu();
  }

  public async NavigateToSubContractors() {
    await this.MenuPage.ClickSubContractorsMenu();
  }

  public async NavigateToFinalPricing() {
    await this.MenuPage.ClickFinalPricingMenu();
  }

  public async NavigateToMyContent() {
    await this.MenuPage.ClickMyContentMenu();
  }

  public async NavigateToContacts() {
    await this.MenuPage.ClickContactsMenu();
  }

  public async NavigateBackToLabor() {
    await this.MenuPage.ClickBackToLabor();
  }

  public async NavigateTo(menu: string){
    await this.MenuPage.ClickMenu(menu);
  }

}
