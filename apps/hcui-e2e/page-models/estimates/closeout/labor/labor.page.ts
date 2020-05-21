import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class LaborPage {
  // titles
  DirectLaborTitle = element.all(by.css('[class="col-6"]')).get(0);
  BreakdownFactoringTitle = element.all(by.css('[class="col-6"]')).get(1);
  IndirectLaborTitle = element.all(by.css('[class="col-6"]')).get(2);

  // buttons
  DirectLaborStartButton = element(by.id('crewRateBtn'));
  IndirectLaborStartButton = element(by.id('btnIndirectLaborStart'));
  BreakdownFactoringStartButton = element(by.id('breakBtn'));

  public async ReturnDirectLaborTitleName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DirectLaborTitle);
    return await this.DirectLaborTitle.getText();
  }

  public async ReturnBreakdownFactoringTitleName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BreakdownFactoringTitle);
    return await this.BreakdownFactoringTitle.getText();
  }

  public async ReturnIndirectLaborTitleName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.IndirectLaborTitle);
    return await this.IndirectLaborTitle.getText();
  }

  public async ClickDirectLaborStartButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DirectLaborStartButton);
    await this.DirectLaborStartButton.click();
  }

  public async ClickIndirectLaborStartButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.IndirectLaborStartButton);
    await this.IndirectLaborStartButton.click();
  }

  public async ClickBreakdownFactoringStartButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BreakdownFactoringStartButton);
    await this.BreakdownFactoringStartButton.click();
  }
} // end LaborPage
