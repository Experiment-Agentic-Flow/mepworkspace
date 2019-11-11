import { browser, by } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryPage } from "../../costLibrary/pages/cost-library.page";
import { protractor } from "protractor/built/ptor";

export class CreateCostLibraryPage {
  static timeOut = 120000;
  
  createButton = browser.element(by.id('create'));
  costLibraryName = browser.element(by.id('name'));

  async clickCreateButton() {
    const costLibraryPage = new CostLibraryPage();

    await this.createButton.click();
    await browserWaitUntilElementIsClickable(costLibraryPage.addItemButton, CreateCostLibraryPage.timeOut);
  }

  async enterNewCostLibraryName(name: string) {
    await browser.sleep(1000)
    await this.costLibraryName.clear();
    await this.costLibraryName.sendKeys(name + protractor.Key.ENTER);
  }
}