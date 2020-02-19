import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";

const estimateCreationPage = new EstimateCreationPage();
const estimateLandingPage = new EstimateLandingPage();
const leftNavigationPage = new LeftNavigationPage();

export class CreateEstimateUtil {

  public async createNewEstimate() {
    await estimateLandingPage.clickCreateEstimateButton();
    await estimateCreationPage.enterEstimatename();
    await estimateCreationPage.clickCreateButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
  };

  public async createNewEstimateIfThereIsNotOne() {
    await estimateLandingPage.estimateList.count().then(async (estimatesCount) => {
      if (estimatesCount <= 0) {
        for (let i = estimatesCount; i < 1; i++) {
          await estimateLandingPage.clickCreateEstimateButton();
          await estimateCreationPage.enterEstimatename();
          await estimateCreationPage.clickCreateButton();
          await leftNavigationPage.selectEstimatesFromLeftNav();
        };
      }
    });
  }

  public async createMultipleEstimates(): Promise<string[]> {
    EstimateCreationGlobals.newlyCreatedEstimatesList = await [];
    for (let i = 0; i < 3; i++) {
      await estimateLandingPage.clickCreateEstimateButton();
      await estimateCreationPage.getEstimateName();
      await EstimateCreationGlobals.newlyCreatedEstimatesList.push(EstimateCreationGlobals.estimateName);
      await estimateCreationPage.clickCreateButton();
      await leftNavigationPage.selectEstimatesFromLeftNav();
    };
    return EstimateCreationGlobals.newlyCreatedEstimatesList;
  };

}