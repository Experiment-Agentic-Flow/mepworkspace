import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export class NewEstimateTakeoffPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ArrowShape = element(by.id('canvasToolArrow'));
  BusySpinnerInSearch = element(by.css('[class="mep-spinner"]'));
  CircleShape = element(by.id('canvasToolCircle'));
  ContentSource = element(by.id('content-sources'));
  ContentSourceToSelect = element.all(by.css('[class="ng-option-label"]'));
  EnterQuantityTextbox = element(by.id('quantityInput-takeoff-add-item'));
  FirstRecordReturnedFromSearch = element(by.css('[aria-rowindex="1"]'));
  ItemToSelectInScaleDropdown = element.all(by.css('[class="ng-option-label"]'));
  RectangleShape = element(by.id('canvasToolRectangle'));
  SearchButton = element(by.id('btnSearch'));
  SearchIcon = element(by.id('estimateTakeoffSearch'));
  TakeoffButton = element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));

  public async ClickArrowShape() {
    await this.EventHandler.Click(this.ArrowShape);
  }

  public async ClickCircleShape() {
    await this.EventHandler.Click(this.CircleShape);
  }

  public async ClickContentSource() {
    await this.EventHandler.Click(this.ContentSource);
  }

  public async ClickContentSourceToSelect(source) {
    await this.EventHandler.SelectValueFromElement(this.ContentSourceToSelect, source);
  }

  public async ClickFirstRecordReturnedFromSearch() {
    await this.EventHandler.Click(this.FirstRecordReturnedFromSearch);
  }

  public async ClickItemToSelectInScaleDropdown(scaleToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInScaleDropdown, scaleToSelect);
  }

  public async ClickRectangleShape() {
    await this.EventHandler.Click(this.RectangleShape);
  }

  public async ClickSearchButton() {
    await this.EventHandler.Click(this.SearchButton);
  }

  public async ClickSearchIton() {
    await this.EventHandler.Click(this.SearchIcon);
  }

  public async ClickTakeoffButton() {
    await this.EventHandler.Click(this.TakeoffButton);
  }

  public async EnterValueInTypeHereToSearchTextbox(value) {
    await this.EventHandler.sendKeys(value, this.TypeHereToSearchTextbox);
  }

  public async ReturnValueOfEnterQuantityTextbox() {
    return await this.EventHandler.GetElementAttribute(this.EnterQuantityTextbox, 'value');
  }

  public async WaitForBusySpinnerInSearchToDisappear(timeout) {
    await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.BusySpinnerInSearch, timeout);
  }
} // end NewEstimateTakeoffPage
