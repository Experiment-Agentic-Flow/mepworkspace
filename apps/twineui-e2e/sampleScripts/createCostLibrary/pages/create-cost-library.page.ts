import { browser, by } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { protractor } from "protractor/built/ptor";

export class CreateCostLibraryPage {

  static timeout = 120000;

  
  createButton = browser.element(by.id('create'));  
  costLibraryName = browser.element(by.id('name'));


  public async clickCreateButton(): Promise<void> {

    const librariesPage = new LibrariesPage();

    await this.createButton.click();
    await browserWaitUntilElementIsClickable(librariesPage.addCostLibraryButton, CreateCostLibraryPage.timeout);

  };

  public async enterNewCostLibraryName(name: string): Promise<void> {

    await this.costLibraryName.clear();

    await this.costLibraryName.sendKeys(name + protractor.Key.ENTER);

  };

}; // end CreateCostLibraryPage