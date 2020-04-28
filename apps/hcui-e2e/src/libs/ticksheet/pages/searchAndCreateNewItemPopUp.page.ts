import { browser, by } from "protractor";
import { browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { CreateNewItemPopUpPage } from "./createNewItemPopUp.page";

export class SearchAndCreateNewItemPopUpPage {
  searchAndCreateNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title","Let's see if this item already exists"));
  createNewItemButton = browser.element(by.id('btnCreateItem'));

  async clickCreateNewItemButton(): Promise<void> {
    const createNewItemPopUpPage = new CreateNewItemPopUpPage();

    await this.createNewItemButton.click();
    await browserWaitUntilElementIsClickable(createNewItemPopUpPage.createNewItemButton, 120000);
  }
}