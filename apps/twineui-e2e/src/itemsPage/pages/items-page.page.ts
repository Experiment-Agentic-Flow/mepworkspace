import { element, by, protractor, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCLName = element(by.id("bcrumb1"));
  wbsChips = element.all(by.css("div[id*='panelWbsTypes'][class='chip-text useEllipses']"));
  gearIcon = element(by.id("settingsButton"));
  removeConfDialog = element(by.id("dialog-bs-confirm"));

  public async getBreadCrumbCLNameText(): Promise<string> {
    return await this.bcrumbCLName.getText();
  };

  public async clickBreadCrumb(): Promise<void> {
    await this.breadcrumb.click();
    await browser.sleep(2000);
  };

  public async clickGearIcon(): Promise<void> {
    await this.gearIcon.click();
  };

  public async removeCCOrWBS(costCenterOrWBSName: string): Promise<void> {
    let title = await costCenterOrWBSName
    let chipDeleteIcon = await element(by.xpath("//div[@title='" + title + "']/parent::div/child::mat-icon"));
    await browserWaitUntilVisibilityOf(chipDeleteIcon, ItemsPage.timeout);
    await chipDeleteIcon.click();
    await browserWaitUntilVisibilityOf(this.removeConfDialog, ItemsPage.timeout);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove, protractor.Key.ENTER);
  };

}