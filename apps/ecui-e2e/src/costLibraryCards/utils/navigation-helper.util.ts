import { CostLibraryCardsPage } from '../pages/cost-library-cards.page';
import { waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { browser, by, element } from 'protractor';
import { CLCreationGlobals } from '../../globals/cost-library-creation-global';

const itemsPage = new ItemsPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

const jsonCommon = require('../../common/testData/data.json');

export class NavigateToCLUtil {
  static timeout = 150000;

  public async navigateToNewlyCreatedCostLibrary(): Promise<void> {
    browser.sleep(2000);
    const libraryName = await costLibraryCardsPage.costLibraryCardNames.last().getText();
    if (libraryName !== jsonCommon.sampleCLAndWBSes.costLibrary) {
      await costLibraryCardsPage.costLibraryCards.last().click();
      await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, NavigateToCLUtil.timeout);
      await waitForTextToBePresentInElement(itemsPage.bcrumbCLName, libraryName);
    }
  }
}
