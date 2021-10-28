import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class UserSettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  PolarAnglesRadioButton = element.all(by.css("input[formControlname=angleInterval]"));

   public async ClickPolarAnglesRadioButton(polarAngleIndex) {
     await this.PolarAnglesRadioButton.get(polarAngleIndex).click();
   };

} // end UserSettingsPage
