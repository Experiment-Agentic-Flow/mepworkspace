import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { UserProfileGlobals } from "../../globals/user-profile-global";
import { LogInPage } from "../../authenticate/pages/login.page";

const logInPage = new LogInPage();

export class UserProfilePage {
  static timeout = 30000;

  userProfileIconButton = element(by.id("userDropDownButton"));
  userProfilePopOver = element(by.className("dropdown-menu user-dropdown show"));
  userName = element(by.xpath("//div[@class='dropdown-menu user-dropdown show']/child::div"));
  signOutButton = element(by.id("sign-outButton"));
  
  public async clickUserProfileIconButton() {
    await this.userProfileIconButton.click();
    await browserWaitUntilVisibilityOf(this.userProfilePopOver, UserProfilePage.timeout);
  };

  public async getUserName(): Promise<string> {
    await this.clickUserProfileIconButton();
    return UserProfileGlobals.userName = await this.userName.getText();
  };
  
  public async clickSignOut() {
    await this.clickUserProfileIconButton();
    await this.signOutButton.click();
    await browserWaitUntilVisibilityOf(logInPage.signInButton, UserProfilePage.timeout);
  };

};