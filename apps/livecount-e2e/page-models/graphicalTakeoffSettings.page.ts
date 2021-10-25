import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class GraphicalTakeoffSettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  GraphicalTakeoffSettingsLink = element(by.id('graphicalTakeoffSettingsMenuLink'));

  public async ClickGraphicalTakeoffSettingsLink() {
    await this.EventHandler.Click(this.GraphicalTakeoffSettingsLink);
  };


} // end GraphicalTakeoffSettingsPage


