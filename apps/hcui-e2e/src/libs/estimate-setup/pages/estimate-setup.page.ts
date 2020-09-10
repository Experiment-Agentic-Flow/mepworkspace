import { browser, by, ExpectedConditions, protractor, promise } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilUrlContains } from '../../common/utils/browser-wait-helper.util';
import { DrawingsPage } from '../../drawings/pages/drawings.page';

export class EstimateSetupPage {
  estimateSetUpLink = browser.element(by.id('estimate-setup-link'));
  drawingsLink = browser.element(by.id('drawings-link'));
  scheduleItemsLink = browser.element(by.id('scheduleitems-link'));
  systemsLink = browser.element(by.id('systems-link'));
  backToEstimateLink = browser.element(by.id('btnBackEstimates'));

  async clickEstimateSetUpLink(): Promise<void> {
    await this.estimateSetUpLink.click();
    await browserWaitUntilUrlContains(browser.baseUrl + '/estimate-setup/', 120000);
  }

  async clickDrawingsLink(): Promise<void> {
    await this.drawingsLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/drawings', 120000);
  }

  async isDrawingsTabPresent(): Promise<boolean> {
    return await this.drawingsLink.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async isSystemsTabDisplayed(): Promise<boolean> {
    return await this.systemsLink.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async isScheduleItemsTabDisplayed(): Promise<boolean> {
    return await this.scheduleItemsLink.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async clickScheduleItemsLink(): Promise<void> {
    const drawingsPage = new DrawingsPage();

    const scheduleItemsTabDisplayed = await this.isScheduleItemsTabDisplayed();
    if(scheduleItemsTabDisplayed === false){
      await drawingsPage.clickContinueWithoutDrawingLink();
    }
    await this.scheduleItemsLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/scheduleitems', 12000);
  }

  async clickSystemsLink(): Promise<void> {
    const drawingsPage = new DrawingsPage();
    
    const systemsTabDisplayed = await this.isSystemsTabDisplayed();
    if(systemsTabDisplayed === false){
      await drawingsPage.clickContinueWithoutDrawingLink();
    }
    await this.systemsLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/estimate-setup/systems', 12000);
  }

  async clickBackToEstimateLink(): Promise<void> {
    await this.backToEstimateLink.click();
  }

}