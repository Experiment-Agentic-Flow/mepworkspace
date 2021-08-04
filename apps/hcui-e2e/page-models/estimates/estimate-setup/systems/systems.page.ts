import { browser, by, element } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';
import { EventHandler } from '../../../../common/handlers/event-handler';
import * as CommonResources from '../../../../common/resources/common.resources.json';

export class SystemsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AddNewSystemButton = element(by.id('btnAddSystem'));
  AddSystemButton = element(by.css('[class="ng-tag-label"]'));
  AllItemListsDropdownEditorIcons = element.all(by.css('.dx-dropdowneditor-icon'));
  AllItemListsInDropdown = element(
    by.css(
      '[class="dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper dx-dropdownlist-popup-wrapper dx-selectbox-popup-wrapper"]'
    )
  ).all(by.css('[class="dx-item dx-list-item"]'));
  AllItemListsSelected = element
    .all(by.css('[class="add-system-picklist"]'))
    .all(by.css('[class="dx-texteditor-input"]'));
  AllSystems = element.all(by.css('.system-select-name'));
  AddThisSystemButton = element(by.id('btnSaveSystem'));
  CreateNewSystemButton = element(by.id('btnCreateNewSystem'));
  CustomSystemText = element.all(by.css('[class="static-estimate-name"]'));
  NextBeginTakeoffButton = element(by.css('[aria-label="Next: Begin Takeoff"]'));
  NextSystemsButton = element(by.css('[aria-label="Next: Systems"]'));
  SelectOrTypeASystemTextbox = element(by.css('[class="ng-input"]')).element(by.tagName('input'));
  TakeoffButtonSideMenu = element(by.id('menuGraphicalTakeoff'));

  public async ClickAddNewSystemButton() {
    await this.EventHandler.Click(this.AddNewSystemButton);
  }

  public async ClickAddSystemButton() {
    await this.EventHandler.Click(this.AddSystemButton);
  }

  public async ClickAllItemListsDropdownEditorIcons(index) {
    await this.EventHandler.Click(this.AllItemListsDropdownEditorIcons, index);
  }

  public async ClickAddThisSystemButton() {
    await this.EventHandler.Click(this.AddThisSystemButton);
  }

  public async ClickCreateNewSystemButton() {
    await this.EventHandler.Click(this.CreateNewSystemButton);
  }

  public async ClickNextBeginTakeoffButton() {
    await this.EventHandler.Click(this.NextBeginTakeoffButton);
  }

  public async ClickNextSystemsButton() {
    await this.EventHandler.Click(this.NextSystemsButton);
  }

  public async ClickSpecificSystem(system) {
    for (let i = 0; i < (await this.ReturnCountOfAllSystems()); i++) {
      if ((await this.ReturnSpecificSystemName(i)) === system) {
        this.EventHandler.Click(this.AllSystems, i);
        break;
      }
    }
  }

  public async EnterValueInItemNameTextbox(value) {
    await this.EventHandler.SendKeys(value, this.SelectOrTypeASystemTextbox);
  }

  public async ReturnItemListName(index) {
    return await this.EventHandler.GetElementAttribute(this.AllItemListsSelected, CommonResources.Value, index);
  }

  public async ReturnItemListsInDropdownName(index) {
    if (index === 0) {
      return await this.ReturnItemListName(0);
    }
    await browser
      .actions()
      .sendKeys(protractor.Key.DOWN)
      .perform();
    return await this.ReturnItemListName(0);
  }

  public async ReturnSpecificSystemName(index) {
    return await this.EventHandler.GetElementText(this.AllSystems, index);
  }

  public async ReturnCountOfAllItemListsSelected() {
    return await this.EventHandler.CountOfElements(this.AllItemListsSelected);
  }

  public async ReturnCountOfAllItemListsInDropdown() {
    return await this.EventHandler.CountOfElements(this.AllItemListsInDropdown);
  }

  public async ReturnCountOfAllSystems() {
    return await this.EventHandler.CountOfElements(this.AllSystems);
  }

  public async ReturnCustomSystemText(nameToFind) {
    return await this.EventHandler.LoopThroughElements(this.CustomSystemText, nameToFind, true);
  }

  public async ClickTakeoffButtonSideMenu() {
    await this.EventHandler.Click(this.TakeoffButtonSideMenu);
  }

} // end SystemsPage
