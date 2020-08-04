import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';
import { EventHandler } from '../../../../common/handlers/event-handler';


export class LaborPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;
  
  //BreakdownFactoringFactoredHours = element.all(by.css('[ng-reflect-ng-class="labor-section-complete"]')).get(1).element(by.css('[class="col-2"]')).element(by.tagName('strong'));
  BreakdownFactoringFactoredHours = element.all(by.tagName('strong')).get(2);
  BreakdownFactoringTotalCost = element.all(by.tagName('strong')).get(3);
  BreakdownFactoringStartButton = element(by.id('breakBtn'));
  DirectLaborStartButton = element(by.id('crewRateBtn'));
  
  // BreakdownFactoringTotalCost = element(by.id('breakBtn'));

  public async ClickBreakdownFactoringStartButton(): Promise<any> {
    await await this.EventHandler.Click(this.BreakdownFactoringStartButton);
  }

  public async ClickDirectLaborStartButton(): Promise<any> {
    await this.EventHandler.Click(this.DirectLaborStartButton);
  }

  public async ReturnBreakdownFactoringFactoredHoursValue() {
    return await this.EventHandler.GetElementText(this.BreakdownFactoringFactoredHours);
  }

  public async ReturnBreakdownFactoringTotalCostValue() {
    return await this.EventHandler.GetElementText(this.BreakdownFactoringTotalCost);
  }
  
} // end LaborPage
