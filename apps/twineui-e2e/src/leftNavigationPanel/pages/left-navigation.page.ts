import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";


const costLibraryCardsPage = new CostLibraryCardsPage();
const estimateLandingPage = new EstimateLandingPage();

const jsonEstimateLandingPageData = require('../../estimateLandingPage/testData/data.json');

export class LeftNavigationPage {
  static timeout = 30000;

  costLibrariesLink = element(by.id("left-nav-menu-item-cost-library"));
  estimateLink = element(by.id("left-nav-menu-item-estimate"));

  public async selectCostLibrariesFromLeftNav() {
    await browser.sleep(2000);
    await this.costLibrariesLink.click();
    await browserWaitUntilVisibilityOf(costLibraryCardsPage.addCostLibraryButton, LeftNavigationPage.timeout);
  };

  public async selectEstimatesFromLeftNav() {
    await this.estimateLink.click();
    await browserWaitUntilInvisibilityOf(estimateLandingPage.loadingSpinner, LeftNavigationPage.timeout);
    await browserWaitUntilVisibilityOf(estimateLandingPage.createEstimateButton, LeftNavigationPage.timeout);
    await browser.sleep(5000);
  };

};