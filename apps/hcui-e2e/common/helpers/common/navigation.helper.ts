import { browser } from 'protractor/built';
import * as logonResources from '../../../common/resources/authentication/valid-logon.resources.json';
import * as regionsResources from '../../../common/resources/regions/regions.resources.json';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { HeaderPage } from '../../../page-models/common/header.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { LogonHelper } from '../authentication/logon.helper';

export class NavigationHelper {
  EstimatesPage;
  HeaderPage;
  LogonHelper;

  constructor() {
    this.EstimatesPage = new EstimatesPage();
    this.HeaderPage = new HeaderPage();
    this.LogonHelper = new LogonHelper();
  }

  public async DirectlyTo(page) {
    await browser.driver.get(browser.baseUrl + page);
  }

  public async CreateEstimate(email?, password?, region?) {
    region == null ? this.Estimates() : this.EstimatesViaRegion(email, password, region);
    await this.EstimatesPage.clickCreateYourFirstEstimateButton();
  }

  public async Estimates() {
    await this.Logon();
    await this.LogonHelper.Logon(logonResources.EmailAddress, logonResources.Password);
    await this.EstimatesPage.ClickAcceptEULA();
  }

  public async EstimatesViaRegion(email, password, region = regionsResources.UnitedStates) {
    await this.Logon();
    await this.LogonHelper.Logon(email, password);

    await this.EstimatesPage.ClickAcceptEULA();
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
