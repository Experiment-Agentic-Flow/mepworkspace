import { browser, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../common/utils/browser-wait-helper.util";

export class ItemManagerPage {
  addNewDropDown = browser.element(by.id('itemMgrAddNewDropDown'));
  addNewButton = this.addNewDropDown.element(by.tagName('button'));
  addNewDropDownList = this.addNewDropDown.element(by.css('[class="dropdown-menu show"]'));
  
  async clickAddNewButton(): Promise<void> {
    await this.addNewButton.click();
    await browserWaitUntilVisibilityOf(this.addNewDropDownList,120000);
  }
}