import { browser, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { TakeoffListsPage } from "../../takeofflists/pages/takeofflists.page";

export class ItemManagerPage {
  addNewDropDown = browser.element(by.id('itemMgrAddNewDropDown'));
  addNewButtonForItemLibrary = this.addNewDropDown.element(by.tagName('button'));
  addNewDropDownList = this.addNewDropDown.element(by.css('[class="dropdown-menu show"]'));

  addNewButtonForTakeoffLists = browser.element(by.id('itemMgrAddNew'));
  //addNewButtonForTakeoffLists = browser.element(by.id('main-content')).element(by.css('button[class="btn btn-primary add-new-button"]'));
  
  async clickAddNewButtonForItemLibrary(): Promise<void> {
    await this.addNewButtonForItemLibrary.click();
    await browserWaitUntilVisibilityOf(this.addNewDropDownList,120000);
  }

  async clickAddNewButtonForTakeoffLists(): Promise<void> {
    const takeoffListsPage = new TakeoffListsPage();
    
    await this.addNewButtonForTakeoffLists.click();
    await browserWaitUntilVisibilityOf(takeoffListsPage.createTakeoffListPopUp, 120000);
  }
}