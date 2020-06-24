import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class ItemLibraryPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ActiveFolder = element(by.css('[class="folder list-item activeElement"]'));
  ActiveItemList = element(by.css('[class="list list-item activeElement"]'));

  public async GetActiveFolderName() {
    await this.EventHandler.GetElementText(this.ActiveFolder);
  }

  public async GetActiveItemListName() {
    await this.EventHandler.GetElementText(this.ActiveItemList);
  }
}
