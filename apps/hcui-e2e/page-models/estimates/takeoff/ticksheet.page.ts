import { browser, by, element } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';
import { EventHandler } from '../../../common/handlers/event-handler';

export class TicksheetPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  CreateNewItemButtonOnPopup = element(by.id('buttonJobItemSave'));
  CopperTakeoffList = element(by.css('[title="Copper, DWV, Type L, 50/50 Solder-Sanitary Vent"]'));
  CreateNewItemButton = element(by.id('btnCreateItem'));
  DoneButton = element(by.id('btnCancelNewTakeoff'));
  ItemNameTextbox = element(by.css('[name="itemName"]'));
  ItemIsLengthBasedCheckbox = element(by.css('[name="itemType"]'));
  Items = element.all(by.css('[class="ng-option ng-option-child"]'));
  PriceTextbox = element(by.css('[data-dx_placeholder="Enter price"]'));
  SearchAndCreateItemLink = element(by.id('createNewItemDivNewTakeoff'));
  Size = element.all(by.css('[class="ng-option-label"]'));
  StartTakeoffButton = element(by.id('btnAddNewTakeoff'));
  Quantity = element(
    by.css(
      '[class="grid-takeoff grid-takeoff-quantity dx-show-invalid-badge dx-numberbox dx-texteditor dx-editor-outlined dx-widget"]'
    )
  );

  public async ClickCreateNewItemButton() {
    await this.EventHandler.Click(this.CreateNewItemButton);
  }

  public async ClickCreateNewItemButtonOnPopup() {
    await this.EventHandler.Click(this.CreateNewItemButtonOnPopup);
  }

  public async ClickDoneButton() {
    await this.EventHandler.Click(this.DoneButton);
  }

  public async ClickItem(index) {
    await this.EventHandler.Click(this.Items, index);
  }

  public async ClickItemIsLengthBasedCheckbox() {
    // TODO: need better way to do this
    await this.EventHandler.SendKeys(protractor.Key.TAB);
    await this.EventHandler.SendKeys(protractor.Key.SPACE);
  }

  public async ClickSearchAndCreateItemLink() {
    await this.EventHandler.Click(this.SearchAndCreateItemLink);
  }

  public async ClickSize(index) {
    await this.EventHandler.Click(this.Size, index);
  }

  public async ClickStartTakeoffButton() {
    await this.EventHandler.Click(this.StartTakeoffButton);
  }

  public async SelectCopperTakeoffList() {
    await browser.sleep(5000);
    await this.EventHandler.Click(this.CopperTakeoffList, null, 10000);
    await browser.sleep(5000);
  }

  public async EnterValueInPriceTextbox(value) {
    // TODO: need better way to do this
    await this.EventHandler.SendKeys(protractor.Key.TAB);
    await this.EventHandler.SendKeys(value);
  }

  public async EnterValueInLaborHoursTextbox(value) {
    // TODO: need better way to do this
    await this.EventHandler.SendKeys(protractor.Key.TAB);
    await this.EventHandler.SendKeys(value);
  }

  public async EnterValueInItemNameTextbox(value) {
    await this.ItemNameTextbox.sendKeys(value);
  }

  public async EnterValueInQuantity(value) {
    await this.EventHandler.SendKeys(value);
  }

  public async SelectFirstSizeInSizeOneDropdown() {
    // TODO: need better way to do this
    await this.ItemNameTextbox.sendKeys(protractor.Key.TAB);
    await this.EventHandler.SendKeys(protractor.Key.ARROW_DOWN);
  }
} // end TicksheetPage
