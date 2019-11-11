import { browser, by } from "protractor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

export class CostLibraryPage { 
  addItemButton = browser.element(by.id('add-itemButton'));
  costLibrariesLink = browser.element(by.id('bcrumb0'));

  async clickCostLibrariesLink(): Promise<void> {
    const librariesPage = new LibrariesPage();

    await this.costLibrariesLink.click();
    await browserWaitUntilElementIsClickable(librariesPage.addCostLibraryButton, 120000);
  }

}