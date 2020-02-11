import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
// import { browserWaitUntilVisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";
import { UserProfileGlobals } from "../../globals/user-profile-global";

export class UserProfilePage {
  static timeout = 30000;

  userProfileIconButton = element(by.id("userDropDownButton"));
  userName = element(by.xpath("//div[@class='dropdown-menu user-dropdown show']/child::div"));

  public async clickUserProfileIconButton() {
    await this.userProfileIconButton.click();
    await browserWaitUntilVisibilityOf(this.userName, UserProfilePage.timeout);
  };

  public async getUserName(): Promise<string> {
    await this.clickUserProfileIconButton();
    return UserProfileGlobals.userName = await this.userName.getText();
  };

};