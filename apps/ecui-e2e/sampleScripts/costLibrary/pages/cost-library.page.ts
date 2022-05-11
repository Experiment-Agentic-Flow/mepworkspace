import { by, element } from "protractor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

export class CostLibraryPage {

  static timeout = 120000;
  

  addItemButton = element(by.id('add-itemButton'));
  costLibrariesLink = element(by.id('bcrumb0'));


  public async clickCostLibrariesLink(): Promise<void> {

    const librariesPage = new LibrariesPage();

    await this.costLibrariesLink.click();

    await browserWaitUntilElementIsClickable(librariesPage.addCostLibraryButton, CostLibraryPage.timeout);

  };

}; // end CostLibraryPage