import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { NavigateToAnEstimateUtil } from "../../estimateLandingPage/utils/navigation-helper.util";
import { EstimateGridPage } from "../pages/estimate-grid.page";
import { browserWaitUntilElementIsClickable, browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { CommonGlobals } from "../../globals/common-global";

const leftNavigationPage = new LeftNavigationPage();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const estimateLandingPage = new EstimateLandingPage();

export class EstimateGridNavigationHelperUtil {
  public async navigateToAnEstimateByIndexAndClickAddItemsButton(indexNumber: number = 0) {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await navigateToAnEstimateUtil.navigateToAnEstimate(indexNumber);
    await estimateGridPage.clickAddItemsButton();
  }

  public async returnToProjectEstimatesPage() {
    await estimateGridPage.clickEstimateTitleDropdownArrow();
    await estimateGridPage.clickNavigateToEstimateHyperlink();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, LeftNavigationPage.timeout);
  }
}