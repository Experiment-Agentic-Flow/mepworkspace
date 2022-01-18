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
  splitContextMenu = element(by.id('splitMenuItem'))
  toggleAddersContextMenu = element(by.id('toggleAddersMenuItem'));
  commitContextMenu = element(by.id('commitRunMenuItem'));
  addPointContextMenu = element(by.id('addPointMenuItem'));
  mergeContextMenu = element(by.id('mergeMenuItem'));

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

      case 'split':
        await this.EventHandler.Click(this.splitContextMenu);
        break;

      case 'toggleAdders':
        await this.EventHandler.Click(this.toggleAddersContextMenu);
        break;

      case 'commitRun':
        await this.EventHandler.Click(this.commitContextMenu);
        break;

      case 'addPoint':
        await this.EventHandler.Click(this.addPointContextMenu);
        break;

      case 'merge':
        await this.EventHandler.Click(this.mergeContextMenu);
        break;

      default:
        console.log('MenuOption is invalid !!!' + MenuOption);
    }
  }
} // end ContextMenuPage
