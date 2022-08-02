import { element, by, browser } from 'protractor';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilInvisibilityOf,
  browserWaitUntilElementIsClickable
} from '../../common/utils/browser-wait-helper.util';
import { CostLibraryCardsPage } from '../../costLibraryCards/pages/cost-library-cards.page';
import { EstimateLandingPage } from '../../estimateLandingPage/pages/estimate-landing-page.page';
import { CommonGlobals } from '../../globals/common-global';
import { ProjectLandingPage } from '../../projectLandingPage/pages/project-landing.page';

const projectLandingPage = new ProjectLandingPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const estimateLandingPage = new EstimateLandingPage();

const jsonEstimateLandingPageData = require('../../estimateLandingPage/testData/data.json');

export class LeftNavigationPage {
  static timeout = 30000;

  costLibrariesLink = element(by.id('left-nav-menu-item-cost-library'));
  estimateLink = element(by.id('left-nav-menu-item-estimate'));
  projectLink = element(by.id('left-nav-menu-item-project'));

  public async selectCostLibrariesFromLeftNav() {
    await browserWaitUntilElementIsClickable(this.costLibrariesLink, LeftNavigationPage.timeout);
    await this.costLibrariesLink.click();
    await browserWaitUntilVisibilityOf(costLibraryCardsPage.addCostLibraryButton, LeftNavigationPage.timeout);
  }

  public async selectEstimatesFromLeftNav() {
    await browserWaitUntilElementIsClickable(this.estimateLink, LeftNavigationPage.timeout);
    await this.estimateLink.click();
    await browserWaitUntilElementIsClickable(estimateLandingPage.createEstimateButton, LeftNavigationPage.timeout);
  }

  public async selectProjectsFromLeftNav() {
    await browserWaitUntilElementIsClickable(this.projectLink, LeftNavigationPage.timeout);
    await this.projectLink.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, LeftNavigationPage.timeout);
  }
}
