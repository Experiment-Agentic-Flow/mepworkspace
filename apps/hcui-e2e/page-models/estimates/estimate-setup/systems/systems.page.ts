import { by, element } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';

export class SystemsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AddNewSystemButton = element(by.id('btnAddSystem'));
  AllSystems = element.all(by.css('.system-select-name'));
  CreateNewSystemButton = element(by.id('btnCreateNewSystem'));
  AllItemListsSelected = element.all(by.css('[aria-selected="true"]'));

  public async ClickAddNewSystemButton() {
    await this.EventHandler.Click(this.AddNewSystemButton);
  }

  public async ClickCreateNewSystemButton() {
    await this.EventHandler.Click(this.CreateNewSystemButton);
  }

  public async ClickSpecificSystem(index) {
    this.EventHandler.Click(this.AllSystems, index);
  }

  public async ReturnSpecificItemListName(index) {
    return await this.EventHandler.GetElementText(this.AllItemListsSelected, index);
  }

  public async ReturnSpecificSystemName(index) {
    return await this.EventHandler.GetElementText(this.AllSystems, index);
  }

  public async ReturnCountOfAllItemListsSelected() {
    return await this.EventHandler.CountOfElements(this.AllItemListsSelected);
  }

  public async ReturnCountOfAllSystems() {
    return await this.EventHandler.CountOfElements(this.AllSystems);
  }
} // end SystemsPage
