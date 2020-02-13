import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";

const costLibraryCardsPage = new CostLibraryCardsPage();

export class LeftNavigationPage {
  static timeout = 60000;

  costLibrariesLink = element(by.className("menu-item-selected"));

  public async selectCostLibrariesFromLeftNav() {
    await browser.sleep(2000);
    await this.costLibrariesLink.click();
    await browserWaitUntilVisibilityOf(costLibraryCardsPage.addCostLibraryButton, LeftNavigationPage.timeout);
  };

};