import { browser, by, ExpectedConditions, ElementArrayFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../src/libs/common/utils/browser-wait-helper.util';

export enum Region {
  UK = "United Kingdom",
  US = "United States",
  CA = "Canada",
  CH = "Switzerland"
};

export class RegionPage {

  regionDropDown = browser.element(by.id('region-select-input'));
  continueButton = browser.element(by.id("btnSelectRegion"));
  regionPlaceholder = browser.element(by.css(".dx-placeholder"));
  regionDescriptionTextMessage = browser.element(by.css("#region h5"));
  getAllRegionOptions(): ElementArrayFinder { return browser.element.all(by.css("div[class^='dx-item dx-list-item']")) };

  async selectRegion(region: Region): Promise<void> {
    await this.clickRegionComboBox();
    await this.getAllRegionOptions().filter(async (regionOptions) => {
      const regionOption = await regionOptions.getText();
      return regionOption === region;
    }).first().click();
    await browserWaitUntilInvisibilityOf(this.getAllRegionOptions().last(), 120000);
  }

  async clickRegionComboBox(): Promise<void> {
    await this.regionDropDown.click();
    await browserWaitUntilVisibilityOf(this.getAllRegionOptions().last(), 120000);
  }

  async getRegions(): Promise<any> {
    return await this.getAllRegionOptions().getText();
  }

  async clickContinueButton(): Promise<void> {
    await this.continueButton.click();
  }

  async getRegionDescriptionTextMessage(): Promise<string> {
    return await this.regionDescriptionTextMessage.getText();
  }

  async getRegionPlaceHolderText(): Promise<string> {
    return await this.regionPlaceholder.getAttribute('data-dx_placeholder');
  }

  async navigateToRegion(): Promise<void> {
    await browser.get(browser.baseUrl + '/region');
  }

  async clearAllStorageAndCookies(): Promise<void> {
    await browser.executeScript('window.sessionStorage.clear();');
    await browser.executeScript('window.localStorage.clear();');
    await browser.driver.manage().deleteAllCookies(); 
  }
}