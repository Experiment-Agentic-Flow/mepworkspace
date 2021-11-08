import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class GraphicalTakeoffSettingsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  GraphicalTakeoffSettingsLink = element(by.id('graphicalTakeoffSettingsMenuLink'));
  StylesTab = element(by.cssContainingText('span', 'Styles'));
  
  public async ClickGraphicalTakeoffSettingsLink() {
    await this.EventHandler.Click(this.GraphicalTakeoffSettingsLink);
  };

  public async ClickUserSettingsTab(TabName) {
    switch (TabName) {
      case 'Styles':
        await this.EventHandler.Click(this.StylesTab);
        break;
      default:
        console.log('TabName is invalid !!!' + TabName);
    }
  };

} // end GraphicalTakeoffSettingsPage


