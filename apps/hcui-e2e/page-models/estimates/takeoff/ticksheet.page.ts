import { by, element } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';
import { EventHandler } from '../../../common/handlers/event-handler';
import * as SanitaryVentResources from '../../../common/resources/estimates/estimate-setup/systems/sanitary-vent.resources.json';
import { GraphicalTakeoffPage } from './graphical-takeoff.page';

export class TicksheetPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  CreateNewItemButtonOnPopup = element(by.id('buttonJobItemSave'));
  CopperTakeoffList = element(by.css('[title="Copper, DWV, Type L, 50/50 Solder-Sanitary Vent"]'));
  CreateNewItemButton = element(by.id('create-new-item'));
  DoneButton = element(by.id('btnCancelNewTakeoff'));  
  FirstItemReturnedFromSearch = element(by.css('[data-test-field="longDescription"]'));
  ItemNameTextbox = element(by.css('[name="itemName"]'));
  ItemIsLengthBasedCheckbox = element(by.css('[name="itemType"]'));
  Items = element.all(by.css('[class="ng-option ng-option-child"]'));
  ItemTextbox = element(by.id('addNewTakeoffItemSelect'));
  NextCloseoutButton = element(by.css('[data-test="button-next"]'));
  NextSummaryButton = element(by.id('btnNavigateSummary'));
  PriceTextbox = element(by.css('[data-dx_placeholder="Enter price"]'));
  Quantity = element(
    by.css(
      '[class="grid-takeoff grid-takeoff-quantity dx-show-invalid-badge dx-numberbox dx-texteditor dx-editor-outlined dx-widget"]'
    )
  );
  SearchAndCreateItemLink = element(by.id('createNewItemDivNewTakeoff'));
  SearchButton = element(by.id('btnSearch'));
  Size = element.all(by.css('[class="ng-option-label"]'));
  StartTakeoffButton = element(by.id('btnAddNewTakeoff'));
  TakeoffItemButton = element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));

  public async ClickCreateNewItemButton() {
    await this.EventHandler.Click(this.CreateNewItemButton);
  }

  public async ClickCreateNewItemButtonOnPopup() {
    await this.EventHandler.Click(this.CreateNewItemButtonOnPopup);
  }

  public async ClickDoneButton() {
    await this.EventHandler.Click(this.DoneButton);
  }

  public async ClickFirstItemReturnedFromSearch() {
    await this.EventHandler.Click(this.FirstItemReturnedFromSearch);
  }

  public async ClickItem(index) {
    await this.EventHandler.Click(this.Items, index);
  }

  public async ClickItemIsLengthBasedCheckbox() {
    // TODO: need better way to do this
    await this.EventHandler.SendKeys(protractor.Key.TAB);
    await this.EventHandler.SendKeys(protractor.Key.SPACE);
  }

  public async ClickItemTextbox() {
    await this.EventHandler.Click(this.ItemTextbox);
  }

  public async ClickNextCloseoutButton() {
    await this.EventHandler.Click(this.NextCloseoutButton);
  }

  public async ClickNextSummaryButton() {
    await this.EventHandler.Click(this.NextSummaryButton);
  }

  public async ClickSearchAndCreateItemLink() {
    await this.EventHandler.Click(this.SearchAndCreateItemLink);
  }

  public async ClickSearchButton() {
    await this.EventHandler.Click(this.SearchButton);
  }

  public async ClickSize(index) {
    await this.EventHandler.Click(this.Size, index);
  }

  public async ClickStartTakeoffButton() {
    await this.EventHandler.Click(this.StartTakeoffButton);
  }

  public async ClickTakeoffItemButton() {
    await this.EventHandler.Click(this.TakeoffItemButton);
  }

  public async SelectCopperTakeoffList() {
    await new GraphicalTakeoffPage().ClickItemInSelectItemDropdown(SanitaryVentResources.CopperDwvTypeL5050Solder);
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

  public async EnterValueInTypeHereToSearchTextbox(value) {
    await this.EventHandler.SendKeys(value, this.TypeHereToSearchTextbox);
  }

  public async SelectFirstSizeInSizeOneDropdown() {
    // TODO: need better way to do this
    await this.ItemNameTextbox.sendKeys(protractor.Key.TAB);
    await this.EventHandler.SendKeys(protractor.Key.ARROW_DOWN);
  }
} // end TicksheetPage
