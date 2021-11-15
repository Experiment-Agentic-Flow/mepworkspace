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
  copyContextMenu = element(by.id('copyMenuItem'));
  pasteContextMenu = element(by.id('pasteMenuItem'));
  deleteContextMenu = element(by.id('deleteAnnotationMenuItem'));

  public async ClickContextMenuOption(MenuOption) {
    switch (MenuOption) {
      case 'addToRun':
        await this.EventHandler.Click(this.addToRunContextMenu);
        break;

      case 'undo':
        await this.EventHandler.Click(this.undoContextMenu);
        break;

      case 'copy':
        await this.EventHandler.Click(this.copyContextMenu);
        break;

      case 'paste':
        await this.EventHandler.Click(this.pasteContextMenu);
        break;

      case 'delete':
        await this.EventHandler.Click(this.deleteContextMenu);
        break;

      default:
        console.log('MenuOption is invalid !!!' + MenuOption);
    }
  }
} // end ContextMenuPage
