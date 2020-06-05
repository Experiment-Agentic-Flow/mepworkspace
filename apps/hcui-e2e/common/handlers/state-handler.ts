import { browser } from 'protractor/built';

export class StateHandler {
  constructor() {}

  public async GetEstimatePropertyValue(key: string) {
    return await browser.executeScript(
      "return JSON.parse(window.localStorage.getItem('estimates')).estimateList[0]." + key + ";"
    );
  }
}
