import { by, browser, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';
export class AutoCountPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }
  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  //element locators
  NewSearchButtonSidePanel = element(by.id('newSearchButton'));
  RepeatSearchButtonSidePanel = element(by.id('repeatSearchButton'));
  RotationOptions = element(by.id('createSearchRotationSelect'));
  ItemToSelectInRotationOptionDropdown = element.all(by.css('[class="ng-option-label"]'));
  CreateSearchNameAutoCount = element(by.id('createSearchNameInput'));
  ConfidenceSlide = element(by.id('createSearchConfidence'));
  ConfidencePercentValue = element(by.id('createSearchConfidence')).element(by.css('input'));
  CustomRotationStartSlide = element(by.css(".dx-rangeslider"));
  CustomRotationStartDegreesValue = element(by.id('createSearchLeftSide')).element(by.css('div:nth-child(6) > div.dx-field > dx-range-slider > input:nth-child(1)'));
  CustomRotationEndSlide = element(by.css('div[aria-label="Till"]'));
  CustomRotationEndDegreesValue = element(by.id('createSearchLeftSide')).element(by.css('div:nth-child(6) > div.dx-field > dx-range-slider > input:nth-child(2)'));
  IntervalSlider = element(by.id('createSearchCustomRotationInterval'));
  IntervalDegreesValue = element(by.id('createSearchCustomRotationInterval')).element(by.css('input'));
  WarningCustomRotation = element(by.id('customRotationWarning'));
  CancelButtonModalAutoCount = element(by.id('createSearchCancelButton'));
  CreateSearchButtonModalAutoCount = element(by.id('createSearchButton'));
  EditSelectionButtonModalAutoCount = element(by.id('createSearchEditSelectionButton'));
  AutoCountModalHeader = element(by.xpath("//div[@id='createSearchLeftSide']/h2[.='Auto Count']"));
  NewPrimarySearchAutoCountModalHeader = element(by.id('createSearchLabel'));
  SearchNameHeader = element(by.css('[for="createSearchNameInput"]'));
  SlideConfidenceNameHeader = element(by.css('[for="createSearchConfidence"]'));
  SelectRotationNameHeader = element(by.css('[for="createSearchRotationSelect"]'));
  SlideCustomRotationNameHeader = element(by.xpath("//strong[contains(.,'Custom Rotation:')]"));
  CustomRotationResults = element(by.id('customRotationResultsLabel')).element(by.css('span'));
  SlideIntervalNameHeader = element(by.css('[for="createSearchCustomRotationInterval"]'));
  CloseAutoCountSidePanel = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="ticons ticons-content_close"]'));
  AutoCountSidePanelPrimarySearchName = element.all(by.id('searchItemNameContainer'));
  AutoCountSidePanelPrimarySearchCount = element.all(by.className('searchItemMatches'));
  PrimaryAutoCountDrawResultsButton = element(by.id('autoCountSearchDrawResultsButton'))
  FirstPrimarySearchResultName = element(by.id('searchItemNameContainer_0'));
  PrimarySearchResultsCloseButton = element(by.id('autoCountSearchResultCloseButton'));
  AutCountSearchResultModal = element(by.id('autoCountSearchResult'));
  AutoCountSecondarySearchButton = element.all(by.className('ticons ticons-search')); 

  public async ClickNewSearchSidePanelButton() {
    await this.EventHandler.Click(this.NewSearchButtonSidePanel);
  }

  public async ClickRepeatSearchSidePanelButton() {
    await this.EventHandler.Click(this.RepeatSearchButtonSidePanel);
  }

  public async SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount) {
    await this.EventHandler.sendKeys(searchNameAutoCount, this.CreateSearchNameAutoCount);
  }

  public async SlideConfidencePercent(confidenceSliderValue) {
    // values for slider confidence percent
    // || 10% : 29  || 20% : 62  || 30% : 95  || 40% : 128 || 50% : 160  ||
    // || 60% : 195 || 70% : 228 || 80% : 260 || 90% : 293  || 100% : 326 ||
    await browser.actions().mouseMove(this.ConfidenceSlide, {x: 0, y: 0 }).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.ConfidenceSlide, {x: confidenceSliderValue, y: 0}).perform();
    await browser.actions().mouseUp().perform();
  }

  public async ClickRotationOptionAutoCountModal() {
    await this.EventHandler.Click(this.RotationOptions);
  }

  public async ClickItemToSelectInRotationOptionDropdown(rotationOptionToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInRotationOptionDropdown, rotationOptionToSelect);
  }

  public async CustomRotationStartDegreesSlide(customRotationStartValue) {
    //default position for start slider handle is set at 0 degrees (value = 0) 
    // || 7.5° : ## || 15° : ##  || 30° : ##  || 45° : 48 || 90° : ##  || 180° : ## || 270° : ## ||
    await browser.sleep(100)
    await browser.actions().mouseMove(this.CustomRotationStartSlide, {x: 0, y: 0}).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.CustomRotationStartSlide, {x: customRotationStartValue, y: 0}).perform();
    await browser.actions().mouseUp().perform();
  }

  public async CustomRotationEndDegreesSlide(customRotationEndValue) {
    // default position for end slider handle is set at 90 degrees (value = 79)
    // || 7.5° : ## || 15° : ##  || 30° : ##  || 45° : 48 || 90° : ##  || 180° : ## || 270° : ## || 360° : 326 ||
    await browser.actions().mouseMove(this.CustomRotationEndSlide, {x: 79, y: 0}).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.CustomRotationEndSlide, {x: customRotationEndValue, y: 0}).perform();
    await browser.actions().mouseUp().perform();
  }

  public async IntervalDegreesSlide(intervalSliderValue) {
    await browser.actions().mouseMove(this.IntervalSlider, {x: 0, y: 0}).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.IntervalSlider, {x: intervalSliderValue, y: 0}).perform();
    await browser.actions().mouseUp().perform();
  }

  public async ClickCancelButtonModalAutoCount() {
    await this.EventHandler.Click(this.CancelButtonModalAutoCount);
  }

  public async GetTextCancelButtonModalAutoCount() {
    return await this.EventHandler.GetElementText(this.CancelButtonModalAutoCount);
  }

  public async ClickCreateSearchButtonModalAutoCount() {
    await this.EventHandler.Click(this.CreateSearchButtonModalAutoCount);
  }

  public async GetTextCreateSearchButtonModalAutoCount() {
    return await this.EventHandler.GetElementText(this.CreateSearchButtonModalAutoCount);
  }

  public async ClickEditSelectionButtonModalAutoCount() {
    await this.EventHandler.Click(this.EditSelectionButtonModalAutoCount);
  }

  public async GetTextEditSelectionButtonModalAutoCount() {
    return await this.EventHandler.GetElementText(this.EditSelectionButtonModalAutoCount);
  }

  public async GetTextAutoCountModalHeader() {
    return await this.EventHandler.GetElementText(this.AutoCountModalHeader);
  }

  public async GetTextNewPrimarySearchAutoCountModalHeader() {
    return await this.EventHandler.GetElementText(this.NewPrimarySearchAutoCountModalHeader);
  }

  public async GetTextSearchNameHeaderModalAutoCount() {
    return await this.EventHandler.GetElementText(this.SearchNameHeader);
  }

  public async GetTextSlideConfidenceHeaderModalAutoCount() {
    return await this.EventHandler.GetElementText(this.SlideConfidenceNameHeader);
  }

  public async GetTextSelectRotationHeaderModalAutoCount() {
    return await this.EventHandler.GetElementText(this.SelectRotationNameHeader);
  }

  public async GetTextSlideCustomRotationHeaderAutoCount() {
    return await this.EventHandler.GetElementText(this.SlideCustomRotationNameHeader);
  }

  public async GetTextCustomRotationResultsValue() {
    return await this.EventHandler.GetElementText(this.CustomRotationResults);
  }

  public async GetTextSlideIntervalHeaderAutoCount() {
    return await this.EventHandler.GetElementText(this.SlideIntervalNameHeader);
  }

  public async GetTextWarningCustomRotationOptions() {
    return await this.EventHandler.GetElementText(this.WarningCustomRotation);
  }

  public async GetTextConfidencePercentValueSlide() {
    return await this.EventHandler.GetElementValue(this.ConfidencePercentValue);
  }

  public async GetTextCustomRotationStartDegreesValueSlide() {
    return await this.EventHandler.GetElementValue(this.CustomRotationStartDegreesValue);
  }

  public async GetTextCustomRotationEndDegreesValueSlide() {
    return await this.EventHandler.GetElementValue(this.CustomRotationEndDegreesValue);
  }

  public async GetTextIntervalDegreesValueSlide() {
    return await this.EventHandler.GetElementValue(this.IntervalDegreesValue);
  }

  public async ClickCloseAutoCountSidePanel() {
    await this.EventHandler.Click(this.CloseAutoCountSidePanel);
  }

  public async WaitForReturnedAutoCountSearchResult(SearchResultIndex) {
    await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.AutoCountSidePanelPrimarySearchCount.get(SearchResultIndex),100000);
  }

  public async GetAutoCountSearchName(AutoCountPrimarySearchNameIndex) {
    return await this.EventHandler.GetElementText(this.AutoCountSidePanelPrimarySearchName.get(AutoCountPrimarySearchNameIndex)); 
  }

  public async GetAutoCountSearchCount(AutoCountPrimarySearchCountIndex) {
    return await this.EventHandler.GetElementText(this.AutoCountSidePanelPrimarySearchCount.get(AutoCountPrimarySearchCountIndex)); 
  }

  public async ClickAutoCountSearchResult(AutoCountSearchNumberIndex) {
    return await this.EventHandler.Click(this.AutoCountSidePanelPrimarySearchName.get(AutoCountSearchNumberIndex)); 
  }

  public async ClickSecondarySearchButton(AutoCountSecondarySearchIndex) {
    return await this.EventHandler.Click(this.AutoCountSecondarySearchButton.get(AutoCountSecondarySearchIndex));   
  }

  public async ClickFirstPrimarySearchResultName() {
    return await this.EventHandler.Click(this.FirstPrimarySearchResultName);
  }

  public async IsClickablePrimaryAutoCountDrawResultsButton() {
    await this.BrowserWaitHelper.BrowserWaitForElementToBeClickable(this.PrimaryAutoCountDrawResultsButton);
  }

  public async ClickPrimarySearchResultsCloseButton() {
    return await this.EventHandler.Click(this.PrimarySearchResultsCloseButton); 
  }

  public async InvisibilityOfAutoCountSearchResultsModal() {
    await this.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(this.AutCountSearchResultModal);
  }
} // end AutoCountPage
