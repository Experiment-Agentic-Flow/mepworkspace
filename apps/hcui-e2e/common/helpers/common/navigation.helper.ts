import { browser } from 'protractor/built';
import * as logonResources from '../../../common/resources/authentication/valid-logon.resources.json';
import * as PagesResources from '../../../common/resources/pages/pages.resources.json';
import * as regionsResources from '../../../common/resources/regions/regions.resources.json';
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

  public async CreateEstimate(email?, password?, region?) {
    region == null ? await this.Estimates() : await this.EstimatesViaRegion(email, password, region);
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

  public async EstimatesViaRegion(email, password, region = regionsResources.UnitedStates) {
    await this.Logon();
    await this.LogonHelper.Logon(email, password);
    await browser.sleep(3000);
    await resetRegionSettings(browser.params.regionLogin.customerName);
    await browser.sleep(3000);
    await this.EstimatesPage.ClickAcceptEULA(4000);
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

  // public async NavigateToCreateEstimate(): Promise<any> {
  //   await this.EstimatesPage();
  //   await new EstimatesHelper().CreateEstimate();
  // }

  // public async navigateToUploadDrawing(): Promise<any> {
  //   await this.NavigateToCreateEstimate();
  //   await new DrawingsHelper().uploadSingleFileDrawingName();
  // }

  // public async navigateToAddSystem(): Promise<any> {

  //     await this.navigateToUploadDrawing();

  //     await _systemsHelper.addSystem();

  // };

  // public async navigateToCloseoutAfterCreatingEstimate(): Promise<any> {

  //     await this.NavigateToCreateEstimate();

  //     await _menuPage.clickCloseoutLink();

  // };

  // public async navigateToSummaryAfterCreatingTakeoff(): Promise<any> {

  //     await this.navigateToAddSystem();

  //     await _closeoutHelper.helperMethodToCreateTakeoff();

  // };

  // public async navigateToCloseoutAfterGettingToTakeoffPage(): Promise<any> {

  //     await this.navigateToAddSystem();

  //     await _systemsPicklistPage.clickNextBeginTakeoffButton();

  //     await _headerPage.clickMenuOnTakeoffScreenButton();

  //     await _headerPage.clickCloseoutLinkOnMenuOnTakeoffScreen();

  // };

  // public async navigatToSystemWithoutDrawing(): Promise<any> {

  //     await this.NavigateToCreateEstimate();

  //     await _uploadDrawingsPage.clickContinueWithoutDrawingsLink();

  // };
}
