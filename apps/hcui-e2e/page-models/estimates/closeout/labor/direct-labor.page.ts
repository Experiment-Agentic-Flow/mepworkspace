import { by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';

export class DirectLaborPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AverageCrewRateCostTextbox = element(by.css('[data-test-field="cost"]'));

  public async UpdateValueInAverageCrewRateCostTextbox(value) {
    await this.EventHandler.Click(this.AverageCrewRateCostTextbox);
    await this.EventHandler.SendKeys(value);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }
} // end CloseoutDirectLaborPage
