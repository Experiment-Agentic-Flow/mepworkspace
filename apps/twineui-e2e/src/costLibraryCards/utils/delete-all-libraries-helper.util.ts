import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { browser } from "protractor";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();

const jsonCommon = require('../../common/testData/data.json');
const jsonCostLibraryCardsData = require('../testData/data.json');

export class DeleteAllLibrariesUtil {

  public async deleteAllExistingCostLibraries(): Promise<void> {
    await costLibraryCardsPage.costLibraryCards.count().then(async (cardsCount) => {
      if (cardsCount > 1) {
        for (let i = cardsCount; i > 1; i--) {
          await costLibraryCardsPage.clickCLMoreButton(0);
          await costLibraryCardsPage.clickCLMoreDeleteOption(0);
          await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
          await costLibraryCardsPage.clickCLDeleteConfModalDeleteButton();
          await waitForTextToBePresentInElement(costLibraryCardsPage.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.delete);
          // await browser.sleep(5000);
        };
      }
    });
  };

  public async deleteNewlyCreatedCL(): Promise<void> {
    await costLibraryCardsPage.clickCLMoreDelete();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await costLibraryCardsPage.clickCLDeleteConfModalDeleteButton();
  }


};