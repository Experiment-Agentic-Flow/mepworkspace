import { by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';

export class DirectLaborPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AverageCrewRateCostTextbox = element(by.css('[data-test-field="cost"]'));
  totalHours = element.all(by.css('[class="closeout-footer-labor"]')).get(0).element(by.css('[class="closeout-footer-value"]'));

  async getTotalHours(): Promise<string> {
    return await this.totalHours.getText();
  }

  public async UpdateValueInAverageCrewRateCostTextbox(value) {
    await this.EventHandler.Click(this.AverageCrewRateCostTextbox);
    await this.EventHandler.SendKeys(value);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }
} // end CloseoutDirectLaborPage
