import { by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class RegionPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ContinueButton = element(by.css('.dx-button-text'));
  RegionComboboxArrow = element(by.css('[role="combobox"]'));
  RegionsList = element.all(by.css('.dx-list-item'));

  public async ClickContinueButton() {
    await this.EventHandler.Click(this.ContinueButton);
  }

  public async ClickRegionComboboxArrow() {
    await this.EventHandler.Click(this.RegionComboboxArrow);
  }

  public async SelectValueFromRegionCombobox(region: string) {
    await this.EventHandler.SelectValueFromElement(this.RegionsList, region);
  }
} // end RegionPage
