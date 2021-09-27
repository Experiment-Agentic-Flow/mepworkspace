import { by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class ContextMenuPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  addToRunContextMenu = element(by.id('addToRunMenuItem'));
  undoContextMenu = element(by.id('undoInRunMenuItem'));

  public async ClickContextMenuOption(MenuOption) {
    switch (MenuOption) {
      case 'addToRun':
        await this.EventHandler.Click(this.addToRunContextMenu);
        break;

        case 'undo':
          await this.EventHandler.Click(this.undoContextMenu);
          break;

      default:
        console.log('MenuOption is invalid !!!' + MenuOption);
    }
  }
} // end ContextMenuPage
