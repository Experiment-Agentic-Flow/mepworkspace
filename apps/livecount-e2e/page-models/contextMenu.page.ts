import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class ContextMenuPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  addToRunContextMenu = element(by.id('addToRunMenuItem'));

  public async ClickContextMenuOption(MenuOption) {
    switch (MenuOption) {
      case 'addToRun':
        await this.EventHandler.Click(this.addToRunContextMenu);
        break;

      default:
        console.log('MenuOption is invalid !!!' + MenuOption);
    }
  }
} // end ContextMenuPage
