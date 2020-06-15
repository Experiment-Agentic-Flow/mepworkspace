import { browser } from 'protractor/built';

export class StateHandler {
  constructor() {}

  public async GetEstimatePropertyValue(key: string, index: number = 0) {
    return await browser.executeScript(
      "return JSON.parse(window.localStorage.getItem('estimates')).estimateList[" + index + '].' + key + ';'
    );
  }

  public async GetCompanySettingsPropertyValue(key: string) {
    return await browser.executeScript(
      "return JSON.parse(window.localStorage.getItem('applicationSettings')).companySettings." + key + ';'
    );
  }
}
