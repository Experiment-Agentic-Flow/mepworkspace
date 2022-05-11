import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { browser } from "protractor";
import { EstimateRightPanelPage } from "../../estimateGrid/pages/right-panel.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import {browserWaitUntilVisibilityOf} from "../../common/utils/browser-wait-helper.util";
import { EstimateGridGlobals } from "../../globals/estimate-grid-globals";

const estimateCreationPage = new EstimateCreationPage();
const estimateLandingPage = new EstimateLandingPage();
const leftNavigationPage = new LeftNavigationPage();

export class CreateEstimateUtil {

  public async createNewEstimate() {
    await estimateLandingPage.clickCreateEstimateButton();
    await estimateCreationPage.editEstimateName();
    await estimateCreationPage.clickUnitsCombobox();
    await estimateCreationPage.assignAnUnit("box");
    await estimateCreationPage.clickCreateButton();
  };

  public async createNewEstimateThroughProject() {
    await estimateLandingPage.clickAddEstimateButton();
    await estimateLandingPage.selectCreateNewOption();
    await estimateCreationPage.editEstimateName();
    await estimateCreationPage.clickUnitsCombobox();
    await estimateCreationPage.assignAnUnit("box");
    await estimateCreationPage.clickCreateButton();
    await waitForTextToBePresentInElement(EstimateGridGlobals.itemDescriptionEstGrid.last(), "Totals for this View");
  }

  public async createNewEstimateIfThereIsNotOne() {
    await estimateLandingPage.estimateList.count().then(async (estimatesCount) => {
      if (estimatesCount <= 0) {
        for (let i = estimatesCount; i < 1; i++) {
          await estimateLandingPage.clickCreateEstimateButton();
          await estimateCreationPage.editEstimateName();
          await estimateCreationPage.clickCreateButton();
          await browser.sleep(4000);
          await leftNavigationPage.selectEstimatesFromLeftNav();
        };
      }
    });
  }

  public async createMultipleEstimates(numberOfEstimates: number = 3): Promise<string[]> {
    EstimateCreationGlobals.newlyCreatedEstimatesList = await [];
    for (let i = 0; i < numberOfEstimates; i++) {
      await estimateLandingPage.clickCreateEstimateButton();
      await estimateCreationPage.getEstimateName();
      await EstimateCreationGlobals.newlyCreatedEstimatesList.push(EstimateCreationGlobals.estimateName);
      await estimateCreationPage.clickCreateButton();
      await browser.sleep(4000);
      await leftNavigationPage.selectEstimatesFromLeftNav();
    };
    return EstimateCreationGlobals.newlyCreatedEstimatesList;
  };
}