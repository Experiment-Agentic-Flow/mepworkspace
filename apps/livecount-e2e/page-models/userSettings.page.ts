import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class UserSettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  PolarAnglesRadioButton = element.all(by.className('angle-interval ng-valid ng-pristine ng-touched'))

  public async ClickContextMenuOption(polarAngleIndex) {
    await this.EventHandler.Click(this.PolarAnglesRadioButton, polarAngleIndex)
  };

} // end UserSettingsPage
