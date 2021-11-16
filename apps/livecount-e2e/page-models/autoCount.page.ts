import { by, browser, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';
import { BrowserWaitHelper } from '../../hcui-e2e/common/helpers/common/browser-wait.helper';
export class AutoCountPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper()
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
  //ConfidenceSlide = element(by.css("[id='createSearchConfidence']")).element(by.css("[class='dx-overlay-content dx-popup-normal dx-resizable dx-popup-inherit-height']"));
  ConfidenceSlide = element(by.id('createSearchConfidence'))
  ConfidencePercentValue = element(by.xpath("//dx-slider[@id='createSearchConfidence']//div[@class='dx-popup-content']"))
  CustomRotationStartSlide = element(by.css(".dx-rangeslider-start-handle > .dx-popup"));
  CustomRotationStartDegreesValue = element(by.css(".dx-rangeslider-start-handle .dx-popup-content"))
  CustomRotationEndSlide = element(by.css(".dx-rangeslider-end-handle"))
  CustomRotationEndDegreesValue = element(by.css(".dx-rangeslider-end-handle .dx-popup-content"))
  IntervalSlide = element(by.css('[id="createSearchCustomRotationInterval"]')).element(by.css('[class="dx-overlay dx-popup dx-popover dx-widget dx-visibility-change-handler dx-tooltip"]'));
  IntervalDegreesValue = element(by.css('[class="dx-widget dx-slider-handle dx-state-hover"]')).element(by.css('[class="dx-overlay-content dx-popup-normal dx-resizable dx-popup-inherit-height"]'));
  WarningCustomRotation = element(by.id('customRotationWarning'));
  CancelButtonModalAutoCount = element(by.id('createSearchCancelButton'));
  CreateSearchButtonModalAutoCount = element(by.id('createSearchButton'));
  EditSelectionButtonModalAutoCount = element(by.id('createSearchEditSelectionButton'));
  AutoCountModalHeader = element(by.xpath("//div[@id='createSearchLeftSide']/h2[.='Auto Count']"));
  NewPrimarySearchAutoCountModalHeader = element(by.id('createSearchLabel'));
  SearchNameHeader= element(by.css('[for="createSearchNameInput"]'));
  SlideConfidenceNameHeader= element(by.css('[for="createSearchConfidence"]'));
  SelectRotationNameHeader= element(by.css('[for="createSearchRotationSelect"]'));
  SlideCustomRotationNameHeader= element(by.xpath("//strong[contains(.,'Custom Rotation:')]"));
  SlideIntervalNameHeader= element(by.css('[for="createSearchCustomRotationInterval"]'));
  closeAutoCountSidePanel = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="ticons ticons-content_close"]'));
  AutoCountSidePanelPrimarySearchResult = element.all(by.css('[class="clickable-text"]'))

  public async ClickNewSearchSidePanelButton() {
    await this.EventHandler.Click(this.NewSearchButtonSidePanel);
  };

  public async ClickRepeatSearchSidePanelButton() {
    await this.EventHandler.Click(this.RepeatSearchButtonSidePanel);
  };

  public async SendKeysCreateSearchNameFieldAutoCount(searchNameAutoCount) {
    await this.EventHandler.sendKeys(searchNameAutoCount, this.CreateSearchNameAutoCount);
  };

  public async SlideConfidencePercent(confidenceSlideValue) {
    // values for slider confidence percent
      // || 10% : 29  || 20% : 62  || 30% : 95  || 40% : 128 || 50% : 160  ||
      // || 60% : 195 || 70% : 228 || 80% : 260 || 90% : 293  || 100% : 326 ||
    await browser.actions().mouseMove(this.ConfidenceSlide, {x:0, y:0}).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.ConfidenceSlide, {x:confidenceSlideValue, y:0}).perform();
    await browser.actions().mouseUp().perform();
  };

  public async ClickRotationOptionAutoCountModal() {
   await this.EventHandler.Click(this.RotationOptions);
  };

  public async ClickItemToSelectInRotationOptionDropdown(rotationOptionToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInRotationOptionDropdown, rotationOptionToSelect);
  }

  public async CustomRotationStartDegreesSlide(customRotationStartValue) {
    await this.EventHandler.MouseMove(this.CustomRotationStartSlide, {x:0, y:0});
    await this.EventHandler.MouseDown(this.CustomRotationStartSlide);
    await this.EventHandler.MouseMove(this.CustomRotationStartSlide, {x:customRotationStartValue, y:0});
  };

  public async CustomRotationEndDegreesSlide(customRotationEndValue) {
    await this.EventHandler.MouseMove(this.CustomRotationEndSlide, {x:0, y:0});
    await this.EventHandler.MouseDown(this.CustomRotationEndSlide);
    await this.EventHandler.MouseMove(this.CustomRotationEndSlide, {x:customRotationEndValue, y:0});
  };

  public async IntervalDegreesSlide(intervalSlideValue) {
    await this.EventHandler.MouseMove(this.IntervalSlide, {x:0, y:0});
    await this.EventHandler.MouseDown(this.IntervalSlide);
    await this.EventHandler.MouseMove(this.IntervalSlide, {x:intervalSlideValue, y:0});
  };

  public async ClickCancelButtonModalAutoCount() {
    await this.EventHandler.Click(this.CancelButtonModalAutoCount);
  };

  public async GetTextCancelButtonModalAutoCount() {
    return await this.EventHandler.GetElementText(this.CancelButtonModalAutoCount);
  };

  public async ClickCreateSearchButtonModalAutoCount() {
    await this.EventHandler.Click(this.CreateSearchButtonModalAutoCount);
  };

  public async GetTextCreateSearchButtonModalAutoCount() {
    return await this.EventHandler.GetElementText(this.CreateSearchButtonModalAutoCount);
  };

  public async ClickEditSelectionButtonModalAutoCount() {
    await this.EventHandler.Click(this.EditSelectionButtonModalAutoCount);
  };

  public async GetTextEditSelectionButtonModalAutoCount() {
    return await this.EventHandler.GetElementText(this.EditSelectionButtonModalAutoCount);
  };

  public async GetTextAutoCountModalHeader() {
    return await this.EventHandler.GetElementText(this.AutoCountModalHeader);
  };

  public async GetTextNewPrimarySearchAutoCountModalHeader() {
    return await this.EventHandler.GetElementText(this.NewPrimarySearchAutoCountModalHeader);
  };

  public async GetTextSearchNameHeaderModalAutoCount() {
    return await this.EventHandler.GetElementText(this.SearchNameHeader);
  };

  public async GetTextSlideConfidenceHeaderModalAutoCount() {
    return await this.EventHandler.GetElementText(this.SlideConfidenceNameHeader);
  };

  public async GetTextSelectRotationHeaderModalAutoCount() {
    return await this.EventHandler.GetElementText(this.SelectRotationNameHeader);
  };

  public async GetTextSlideCustomRotationHeaderAutoCount() {
    return await this.EventHandler.GetElementText(this.SlideCustomRotationNameHeader);
  };

  public async GetTextSlideIntervalHeaderAutoCount() {
    return await this.EventHandler.GetElementText(this.SlideIntervalNameHeader);
  };

  public async GetTextWarningCustomRotationOptions() {
    return await this.EventHandler.GetElementText(this.WarningCustomRotation)
  };

  public async GetTextConfidencePercentValueSlide() {
    return await this.EventHandler.GetElementValue(this.ConfidencePercentValue)
  };

  public async GetTextCustomRotationStartDegreesValueSlide() {
    await this.EventHandler.GetElementText(this.CustomRotationStartDegreesValue)
  };

  public async GetTextCustomRotationEndDegreesValueSlide() {
    return await this.EventHandler.GetElementText(this.CustomRotationEndDegreesValue)
  };

  public async GetTextIntervalDegreesValueSlide() {
    return await this.EventHandler.GetElementText(this.IntervalDegreesValue)
  };

  public async ClickCloseAutoCountSidePanel() {
    await this.EventHandler.Click(this.closeAutoCountSidePanel);
  };

public async waitForPrimarySearchResultCountToBeReturned(index) {
  await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.AutoCountSidePanelPrimarySearchResult.get(index), 600000)
}

public async GetTextAutoCountSidePanelPrimarySearchResult(index) {
  return await this.EventHandler.GetElementText(this.AutoCountSidePanelPrimarySearchResult, index)
}

} // end AutoCountPage