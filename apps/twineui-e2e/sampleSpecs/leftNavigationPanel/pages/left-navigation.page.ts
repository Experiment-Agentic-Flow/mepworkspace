import { element, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const librariesPage = new LibrariesPage();

export class LeftNavigationPage {

  static timeout = 60000;

  costLibrariesLink = element(by.className("menu-item-selected"));

  public async selectCostLibrariesFromLeftNav(): Promise<void> {

    await this.costLibrariesLink.click();

    await browserWaitUntilVisibilityOf(librariesPage.addCostLibraryButton, LeftNavigationPage.timeout);

  };

};