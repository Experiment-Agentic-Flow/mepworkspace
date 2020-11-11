import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class ItemLibraryPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ActiveFolder = element(by.css('[class="folder list-item activeElement"]'));
  ActiveItemList = element(by.css('[class="list list-item activeElement"]'));
  NonActiveFolder = element(by.css('[class="ticons ticons-folder"]'));

  public async ClickNonActiveFolder() {
    await browser
      .actions()
      .mouseMove(this.NonActiveFolder)
      .mouseDown()
      .mouseUp()
      .perform();
  }

  public async GetActiveFolderName() {
    return await this.EventHandler.GetElementText(this.ActiveFolder);
  }

  public async GetActiveItemListName() {
    return await this.EventHandler.GetElementText(this.ActiveItemList);
  }
}
