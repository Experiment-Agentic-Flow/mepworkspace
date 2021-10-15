import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export class NewGraphicalTakeoffPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AnyCatalogNumberReturnedFromSearch = element.all(by.css('[aria-rowindex="1"]'));
  ArrowShape = element(by.id('canvasToolArrow'));
  AuditTrailButton = element(by.id('estimateTakeoffAuditTrail'));
  BusySpinnerInSearch = element
    .all(
      by.css(
        '[style="height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;"]'
      )
    )
    .get(1);

  BusySpinnerInSearch2 = element
    .all(
      by.css(
        '[style="height: 48px; width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;"]'
      )
    )
    .get(0);
  CircleShape = element(by.id('canvasToolCircle'));
  CommitButton = element(by.id('submitButton'));
  CreateAndCommitGraphicalButton = element(by.id('submitButton'));
  CreateAndCommitFullScreenButton = element(by.id('submitButton'));
  CreateItemButton = element(by.id('commonButtonContainer'));
  ContentSource = element(by.id('contentSearchContainer')).element(by.id('content-sources'));
  ContentSourceToSelect = element.all(by.css('[class="ng-option-label"]'));
  CustomItemButton = element(by.id('estimateTakeoffCustomItem'));
  EnterQuantityTextbox = element(by.id('quantityInput-takeoff-add-item')).element(
    by.css('[class="dx-texteditor-input"]')
  );
  EnterQuantityCustomItemGraphicalTextbox = element(by.id('quantityInput-takeoff-add-custom-item-graphical'));
  EnterQuantityCustomItemFullScreenTextbox = element(by.id('quantityInput-takeoff-add-custom-item-nongraphical'));
  FavoritesIcon = element(by.id('favoritesTakeoff'));
  FavoritesChevronRightIcon = element.all(by.css('[class="category-toggle-arrow ticons ticons-chevron_right"]')).get(0);
  FirstRecordReturnedFromSearch = element(by.id('contentSearchContainer')).all(by.css('[data-test-row="0"]')).get(0);
  LibraryIcon = element(by.id('estimateTakeoffSearch'));
  MeasureType = element(by.id('measureTypeSelect'));
  MeasureTypeToSelect = element.all(by.css('[class="ng-option-label"]'));
  ItemToSelectInScaleDropdown = element.all(by.css('[class="ng-option-label"]'));
  DrawingDropdownArrow = element(by.css('[class="ng-arrow-wrapper"]'))
  ItemToSelectInDrawingDropdown = element.all(by.css('[class="drawing-option-name"]'));
  ManufacturerFilteredNames = element.all(by.css('[class="dx-item-content dx-list-item-content"]'));
  ManufacturerFilterIcon = element.all(by.css('[class="dx-column-indicators"]')).get(4);
  ManufacturerReturned = element.all(by.css('[data-test-field="manufacturerName"]')).get(0);
  NextSummaryButton = element(by.id('nextButton'));
  RectangleShape = element(by.id('canvasToolRectangle'));
  ScaleDropdown = element(by.id('scale-selector'));
  SearchButton = element(by.id('contentSearchContainer')).element(by.id('btnSearch'));
  SearchIcon = element(by.id('estimateTakeoffSearch'));
  TakeoffButton = element(by.id('contentSearchContainer')).element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchContainer')).element(by.id('contentSearchInput'));
  RightMenuCommitItem = element(by.id('commitRunMenuItem'));
  DrawingDropdown = element(by.css('[class="drawing-tab"]')).element(by.css('[class="ng-input"]'));
  
  public async ClickArrowShape() {
    await this.EventHandler.Click(this.ArrowShape);
  }

  public async ClickAuditTrailButton() {
    await this.EventHandler.Click(this.AuditTrailButton);
  }

  public async ClickCircleShape() {
    await this.EventHandler.Click(this.CircleShape);
  }

  public async ClickCommitButton() {
    await this.EventHandler.Click(this.CommitButton);
  }

  public async ClickCreateAndCommitGraphicalButton() {
    await this.EventHandler.Click(this.CreateAndCommitGraphicalButton);
  }

  public async ClickCreateAndCommitFullScreenButton() {
    await this.EventHandler.Click(this.CreateAndCommitFullScreenButton);
  }

  public async ClickCreateItemButton() {
    await this.EventHandler.Click(this.CreateItemButton);
  }

  public async ClickFavoritesIcon() {
    await this.EventHandler.Click(this.FavoritesIcon);
  }

  public async ClickFavoritesChevronRightIcon() {
    await this.EventHandler.Click(this.FavoritesChevronRightIcon);
  }

  public async ClickLibraryIcon() {
    await this.EventHandler.Click(this.LibraryIcon);
  }

  public async ClickMeasureType() {
    await this.EventHandler.Click(this.MeasureType);
  }

  public async ClickItemIsToSelect(ItemIs) {
    await this.EventHandler.SelectValueFromElement(this.MeasureTypeToSelect, ItemIs);
  }

  public async ClickContentSource() {
    await this.EventHandler.Click(this.ContentSource);
  }

  public async ClickContentSourceToSelect(source) {
    await this.EventHandler.SelectValueFromElement(this.ContentSourceToSelect, source);
  }

  public async ClickCustomItemButton() {
    await this.EventHandler.Click(this.CustomItemButton);
  }

  public async ClickFirstRecordReturnedFromSearch() {
    await this.EventHandler.Click(this.FirstRecordReturnedFromSearch);
  }

  public async ClickAnyCatalogNumberReturnedFromSearch(name) {
    await this.EventHandler.LoopThroughElements(this.AnyCatalogNumberReturnedFromSearch, name);
  }

  public async ClickItemToSelectInScaleDropdown(scaleToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInScaleDropdown, scaleToSelect);
  }

  public async ClickManufacturerFilterIcon() {
    await this.EventHandler.Click(this.ManufacturerFilterIcon);
  }

  public async ClickNextSummaryButton() {
    await this.EventHandler.Click(this.NextSummaryButton);
  }

  public async ClickRectangleShape() {
    await this.EventHandler.Click(this.RectangleShape);
  }

  public async ClickRighClickCommitItem() {
    await this.EventHandler.Click(this.RightMenuCommitItem);
  }

  public async ClickScaleDropdown() {
    await this.EventHandler.Click(this.ScaleDropdown);
  }

  public async ClickSearchButton() {
    await this.EventHandler.Click(this.SearchButton);
  }

  public async ClickSearchIcon() {
    await this.EventHandler.Click(this.SearchIcon);
  }

  public async ClickTakeoffButton() {
    await this.EventHandler.Click(this.TakeoffButton);
  }

  public async EnterValueInEnterQuantityTextbox(value) {
    await this.EventHandler.sendKeys(value, this.EnterQuantityTextbox);
  }

  public async EnterValueInEnterQuantityCustomItemGraphicalTextbox(value) {
    await this.EventHandler.sendKeys(value, this.EnterQuantityCustomItemGraphicalTextbox);
  }

  public async EnterValueInEnterQuantityCustomItemFullScreenTextbox(value) {
    await this.EventHandler.sendKeys(value, this.EnterQuantityCustomItemFullScreenTextbox);
  }

  public async EnterValueInTypeHereToSearchTextbox(value) {
    await this.EventHandler.sendKeys(value, this.TypeHereToSearchTextbox);
  }

  public async ReturnManufacturerFilteredNames() {
    return this.EventHandler.GetElementText(this.ManufacturerFilteredNames, '0');
  }

  public async ReturnManufacturerReturnedValue() {
    return await this.EventHandler.GetElementText(this.ManufacturerReturned);
  }

  public async ReturnValueOfEnterQuantityTextbox() {
    return await this.EventHandler.GetElementAttribute(this.EnterQuantityTextbox, 'value');
  }

  public async WaitForBusySpinnerInSearchToDisappear(timeout) {
    await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.BusySpinnerInSearch, timeout);
  }

  public async WaitForBusySpinnerInSearch2ToDisappear(timeout) {
    await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.BusySpinnerInSearch2, timeout);
  }

  public async ClickDrawingDropdownArrow() {
    await this.EventHandler.Click(this.DrawingDropdownArrow);
  }

  public async ClickItemToSelectInDrawingDropdown(drawingToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInDrawingDropdown, drawingToSelect);
  }

  public async ClickDrawingDropdown() {
    await this.EventHandler.Click(this.DrawingDropdown);
  }

} // end NewGraphicalTakeoffPage
