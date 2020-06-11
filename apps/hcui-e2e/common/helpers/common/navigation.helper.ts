import { browser } from 'protractor/built';
import * as logonResources from '../../../common/resources/authentication/valid-logon.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { HeaderPage } from '../../../page-models/common/header.page';
import { RegionPage } from '../../../page-models/common/region.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { resetRegionSettings } from '../../../src/libs/authenticate/utils/region-settings-helper.util';
import { LogonHelper } from '../authentication/logon.helper';

export class NavigationHelper {
  constructor() {
    this.EstimatesPage = new EstimatesPage();
    this.HeaderPage = new HeaderPage();
    this.LogonHelper = new LogonHelper();
    this.RegionPage = new RegionPage();
  }

  EstimatesPage: EstimatesPage;
  HeaderPage: HeaderPage;
  LogonHelper: LogonHelper;
  RegionPage: RegionPage;

  public async DirectlyTo(page) {
    await browser.driver.get(browser.baseUrl + page);
  }

  public async CompanySettings(email: string, password: string) {
    await this.Logon();
    await this.LogonHelper.Logon(email, password);
    await browser.sleep(3000);
    await resetRegionSettings(browser.params.regionLogin.customerName);
    await browser.sleep(3000);
    await this.EstimatesPage.ClickAcceptEULA(4000);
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
    await this.LogonHelper.Logon(logonResources.EmailAddress, logonResources.Password);
    await this.EstimatesPage.ClickAcceptEULA();
  }

  public async EstimatesViaRegion(email: string, password: string, region: string) {
    await this.CompanySettings(email, password);
    await this.RegionPage.ClickRegionComboboxArrow();
    await this.RegionPage.SelectValueFromRegionCombobox(region);
    await this.RegionPage.ClickContinueButton();
  }

  public async ItemManager() {
    await this.Estimates();
    await this.HeaderPage.ClickUserSettings();
    await this.HeaderPage.ClickItemManagerLink();
  }

  public async Logon() {
    await new LogonPage().GetPage(await browser.baseUrl);
  }

  public async Logout() {
    await this.HeaderPage.ClickUserSettings();
    await this.HeaderPage.ClickSignOutButton();
    await this.HeaderPage.ClickSignOutPopupButton();
  }
}
