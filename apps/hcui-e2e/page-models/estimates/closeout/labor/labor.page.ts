import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';
import { EventHandler } from '../../../../common/handlers/event-handler';


export class LaborPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;
  
  BreakdownFactoringFactoredHours = element.all(by.tagName('strong')).get(2);  
  BreakdownFactoringStartButton = element(by.id('breakBtn'));
  BreakdownFactoringTotalCost = element.all(by.tagName('strong')).get(3);
  DirectLaborStartButton = element(by.id('crewRateBtn'));
  TotalHoursInFooter = element(by.css('[class="closeout-footer"]')).element(by.css('[class="closeout-footer-value"]'));
  TotalLaborCostInFooter = element(by.css('[class="closeout-footer-labor"]')).element(by.css('[class="closeout-footer-value"]'));
  TotalLaborHoursInFooter = element.all(by.css('[class="total-value"]')).get(0);
  ProjectTotalInFooter = element.all(by.css('[class="total-value"]')).get(1);

  public async ClickBreakdownFactoringStartButton(): Promise<any> {
    await this.EventHandler.Click(this.BreakdownFactoringStartButton);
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

  public async ReturnTotalHoursInFooterValue() {
    return await this.EventHandler.GetElementText(this.TotalHoursInFooter);
  }

  public async ReturnTotalLaborCostInFooterValue() {
    return await this.EventHandler.GetElementText(this.TotalLaborCostInFooter);
  }

  public async ReturnTotalLaborHoursInFooterValue() {
    return await this.EventHandler.GetElementText(this.TotalLaborHoursInFooter);
  }

  public async ReturnProjectTotalInFooterValue() {
    return await this.EventHandler.GetElementText(this.ProjectTotalInFooter);
  }
  
} // end LaborPage
