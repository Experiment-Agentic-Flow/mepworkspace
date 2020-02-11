import { element, by, browser } from "protractor";
import { ProfileIconGlobals } from "../../globals/profile-icon-global";

export class ProfileIconPage {
  static timeout = 30000;

  userDropDownButton = element(by.id("userDropDownButton"));
  userName = element(by.xpath("//*[@id=\"header\"]/div[2]/div/div/div/div[1]"));

  public async clickUserDropDown(): Promise<void> {
    await this.userDropDownButton.click();
  }

  public async getUserName(): Promise<string> {
    await this.clickUserDropDown();
    await browser.sleep(1000);
    return ProfileIconGlobals.userName = await this.userName.getText();
  };

};