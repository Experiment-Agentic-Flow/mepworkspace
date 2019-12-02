import { browser, by, ExpectedConditions, protractor } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { getBaseUrl } from 'apps/oldtwine/src/AppStartupModule';

export class EstimateSetUp {

  estimateSetUpLink = browser.element(by.id('Estimate Setup'));
  drawingsLink = browser.element(by.id('Drawings'));
  scheduleItemsLink = browser.element(by.id('Schedule items'));
  systemsLink = browser.element(by.id('Systems'));
  backToEstimateLink = browser.element(by.id('btnBackEstimates'));

  async clickEstimateSetUpLink(waitForLoad = true) {
    await this.estimateSetUpLink.click();
    if (waitForLoad) return browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/scheduleitems', 12000);

  }

  async clickDrawingsLink() {
    await this.drawingsLink.click();
    browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/drawings', 12000);
    }
 
  async clickScheduleItemsLink(){
    await this.scheduleItemsLink.click();
    browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/scheduleitems',12000);
  }  

  async clickSystemsLink(){
    await this.systemsLink.click();
    browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/systems' ,12000);
  }

  async clickBackToEstimateLink(){
    await this.backToEstimateLink.click();
  }

}