import { browser } from 'protractor/built';
import { EstimatesHelper } from '../../../common/helpers/estimates/estimates.helper';
import * as logonResources from '../../../common/resources/authentication/valid-logon.resources.json';
import { LogonPage } from '../../../page-models/authentication/logon.page';
import { HeaderPage } from '../../../page-models/common/header.page';
import { EstimatesPage } from '../../../page-models/estimates/estimates.page';
import { LogonHelper } from '../authentication/logon.helper';
import { DrawingsHelper } from '../estimates/estimate-setup/drawings.helper';

// export var _allEstimatesPage: AllEstimatesPage = new AllEstimatesPage();
// export var _closeoutHelper: CloseoutHelper = new CloseoutHelper();
// export var _estimateHelper: EstimateHelper = new EstimateHelper();
export var _headerPage: HeaderPage = new HeaderPage();
export var _logonHelper: LogonHelper = new LogonHelper();
// export var _logonPage: LogonPage = new LogonPage();
// export var _menuPage: MenuPage = new MenuPage();
// export var _systemsHelper: SystemsHelper = new SystemsHelper();
/// export var _uploadDrawingsHelper: UploadDrawingsHelper = new UploadDrawingsHelper();
// export var _uploadDrawingsPage: UploadDrawingsPage = new UploadDrawingsPage();

export class NavigationHelper {
  public async DirectlyTo(page): Promise<any> {
    await browser.driver.get(browser.baseUrl + page);
  }

  public async EstimatesPage(): Promise<any> {
    await this.LogonPage();
    await _logonHelper.Logon(logonResources.EmailAddress, logonResources.Password);
    await new EstimatesPage().ClickAcceptEULA();
  }

  public async ItemManager(): Promise<any> {
    await this.EstimatesPage();
    await _headerPage.ClickUserSettings();
    await _headerPage.ClickItemManagerLink();
  }

  public async LogonPage(): Promise<any> {
    await new LogonPage().GetPage(await browser.baseUrl);
  }

  public async Logout(): Promise<any> {
    await _headerPage.ClickUserSettings();
    await _headerPage.ClickSignOutButton();
    await _headerPage.ClickSignOutPopupButton();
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
