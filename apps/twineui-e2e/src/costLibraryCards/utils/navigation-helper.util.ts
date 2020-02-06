import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const itemsPage = new ItemsPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

export class NavigateToCLUtil {
  static timeout = 60000;

  public async navigateToNewlyCreatedCostLibrary(): Promise<void> {
    let libraryName = await costLibraryCardsPage.costLibraryCardNames.last().getText();
    await costLibraryCardsPage.costLibraryCards.last().click();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, NavigateToCLUtil.timeout);
    await waitForTextToBePresentInElement(itemsPage.bcrumbCLName, libraryName);
  };
};