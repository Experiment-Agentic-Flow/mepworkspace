import { browser, by, ExpectedConditions } from "protractor";
import { browserWaitUntilUrlContains, browserWaitUntilUrlIs, browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";

export class NavigationMenuPage {
  estimateSetUpLink = browser.element(by.id('estimate-setup-link'));
  takeoffLink = browser.element(by.id('takeoff-link'));
  summaryLink = browser.element(by.id('summary-link'));
  closeoutLink = browser.element(by.id('closeout-link'));
  backToEstimateLink = browser.element(by.css('div[class="vertical-menu-estimates"]')).element(by.css('a[href="/"]'));
  menuButton = browser.element(by.id('verticalMenuOpen'));
  
  async isEstimateSetUpLinkDisplayed(): Promise<boolean> {
    return await this.estimateSetUpLink.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async clickEstimateSetupLink(): Promise<void> {
    const currentIrl = await browser.getCurrentUrl();
    if (!currentIrl.includes('/estimate-setup')) {
      await this.estimateSetUpLink.click();
      await browserWaitUntilUrlContains(browser.baseUrl + '/estimate-setup/', 120000);
    }
  }

  async clickTakeoffLink(): Promise<void> {
    await this.takeoffLink.click();

    const takeoffUrl = ExpectedConditions.urlIs(browser.baseUrl + '/takeoff');
    const ticksheetUrl = ExpectedConditions.urlIs(browser.baseUrl + '/ticksheet');
    await browser.wait(ExpectedConditions.or(takeoffUrl, ticksheetUrl), 120000);
  }

  async clickSummaryLink(): Promise<void> {
    await this.summaryLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/summary', 120000)
  }

  async clickCloseoutLink(): Promise<void> {
    await this.closeoutLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/closeout', 120000);
  }

 
  async clickMenuButton(): Promise<void> {
    await this.menuButton.click();
    await browserWaitUntilElementIsClickable(this.estimateSetUpLink, 120000);
  }

  async clickBackToEstimates(estimateName: string): Promise<void> {
    const estimatesPage = new EstimatesPage();
    await this.clickMenuButton();
    await this.backToEstimateLink.click();
    await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName), 120000);
  }
}