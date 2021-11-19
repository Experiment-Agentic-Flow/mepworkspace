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
  ConfidencePercentValue = element(by.xpath("//dx-slider[@id='createSearchConfidence']//div[@class='dx-popup-content']"));
  CustomRotationStartSlide = element(by.css(".dx-rangeslider-start-handle .dx-popup-wrapper"))
  CustomRotationStartDegreesValue = element(by.css('.dx-rangeslider-start-handle .dx-popup-content'));
  CustomRotationEndSlide = element(by.css('[class="dx-widget dx-slider-handle dx-rangeslider-end-handle"]'));
  CustomRotationEndDegreesValue = element(by.css('.dx-rangeslider-end-handle .dx-popup-content'));
  IntervalSlide = element(by.css('[id="createSearchCustomRotationInterval"]')).element(by.css('[class="dx-overlay dx-popup dx-popover dx-widget dx-visibility-change-handler dx-tooltip"]'));
  IntervalSlider = element(by.id('createSearchCustomRotationInterval'));
  IntervalDegreesValue = element(by.css('[class="dx-widget dx-slider-handle dx-state-hover"]')).element(by.css('[class="dx-overlay-content dx-popup-normal dx-resizable dx-popup-inherit-height"]'));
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
  SlideIntervalNameHeader = element(by.css('[for="createSearchCustomRotationInterval"]'));
  closeAutoCountSidePanel = element(by.css('[class="side-panel side-panel-right open"]')).element(by.css('[class="ticons ticons-content_close"]'));
  PrimaryA1OriginalRotation80ConfidenceName = element(by.cssContainingText('span', 'A1 Original 80%'));
  PrimaryA1OriginalRotation80ConfidenceCount = element(by.cssContainingText('strong', '114/114'));
  PrimaryA1OriginalRotation50ConfidenceName = element(by.cssContainingText('span', 'A1 Original 50%'));
  PrimaryA1OriginalRotation50ConfidenceCount = element(by.cssContainingText('strong', '171/171'));
  PrimaryA1OriginalRotation20ConfidenceName = element(by.cssContainingText('span', 'A1 Original 20%'));
  PrimaryA1OriginalRotation20ConfidenceCount = element(by.cssContainingText('strong', '2264/2264'));
  PrimaryA190Rotation90ConfidenceName = element(by.cssContainingText('span', 'A1 90 Rotation 90%'));
  PrimaryA190Rotation90ConfidenceCount = element(by.cssContainingText('strong', '91/91'));
  PrimaryA190Rotation60ConfidenceName = element(by.cssContainingText('span', 'A1 90 Rotation 60%'));
  PrimaryA190Rotation60ConfidenceCount = element(by.cssContainingText('strong', '114/114'));
  PrimaryA190Rotation30ConfidenceName = element(by.cssContainingText('span', 'A1 90 Rotation 30%'));
  PrimaryA190Rotation30ConfidenceCount = element(by.cssContainingText('strong', '899/899'));
  PrimaryA1CustomRotation70ConfidenceName = element(by.cssContainingText('span', 'A1 Custom Rotation 70%'));
  PrimaryA1CustomRotation70ConfidenceCount = element(by.cssContainingText('strong', '114/114'));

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
    await browser.actions().mouseMove(this.ConfidenceSlide, { x: 0, y: 0 }).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.ConfidenceSlide, { x: confidenceSliderValue, y: 0 }).perform();
    await browser.actions().mouseUp().perform();
  }

  public async ClickRotationOptionAutoCountModal() {
    await this.EventHandler.Click(this.RotationOptions);
  }

  public async ClickItemToSelectInRotationOptionDropdown(rotationOptionToSelect) {
    await this.EventHandler.SelectValueFromElement(this.ItemToSelectInRotationOptionDropdown, rotationOptionToSelect);
  }

  public async CustomRotationStartDegreesSlide(customRotationStartValue) {
    // default position for start slider handle is set at 0 degrees (value = 0)
    await browser.actions().mouseMove(this.CustomRotationStartSlide, { x: 2, y: 0 }).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.CustomRotationStartSlide, { x: customRotationStartValue, y: 0 }).perform();
    await browser.actions().mouseUp().perform();
  }

  public async CustomRotationEndDegreesSlide(customRotationEndValue) {
    // default position for end slider handle is set at 90 degrees (value = 79)
    await browser.actions().mouseMove(this.CustomRotationEndSlide, { x: 79, y: 0 }).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.CustomRotationEndSlide, { x: customRotationEndValue, y: 0 }).perform();
    await browser.actions().mouseUp().perform();
  }

  public async IntervalDegreesSlide(intervalSliderValue) {
    // await this.EventHandler.MouseMove(this.IntervalSlide, { x: 0, y: 0 });
    // await this.EventHandler.MouseDown(this.IntervalSlide);
    // await this.EventHandler.MouseMove(this.IntervalSlide, { x: intervalSlideValue, y: 0 });
    await browser.actions().mouseMove(this.IntervalSlider, { x: 0, y: 0 }).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.IntervalSlider, { x: intervalSliderValue, y: 0 }).perform();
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
    await this.EventHandler.GetElementText(this.CustomRotationStartDegreesValue);
  }

  public async GetTextCustomRotationEndDegreesValueSlide() {
    return await this.EventHandler.GetElementText(this.CustomRotationEndDegreesValue);
  }

  public async GetTextIntervalDegreesValueSlide() {
    return await this.EventHandler.GetElementText(this.IntervalDegreesValue);
  }

  public async ClickCloseAutoCountSidePanel() {
    await this.EventHandler.Click(this.closeAutoCountSidePanel);
  }

  public async WaitForReturnedAutoCountSearchResult(AutoCountSearchName) {
    switch (AutoCountSearchName) {
      case 'A1 Original 80%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA1OriginalRotation80ConfidenceCount,300000);
        break;
      case 'A1 Original 50%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA1OriginalRotation50ConfidenceCount,300000);
        break;
      case 'A1 Original 20%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA1OriginalRotation20ConfidenceCount,300000);
        break;
      case 'A1 90 Rotation 90%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA190Rotation90ConfidenceCount,300000);
        break;
      case 'A1 90 Rotation 60%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA190Rotation60ConfidenceCount,300000);
        break;
      case 'A1 90 Rotation 30%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA190Rotation30ConfidenceCount,300000);
        break;
      case 'A1 Custom Rotation 70%':
        await this.BrowserWaitHelper.BrowserWaitUntilVisibilityOf(this.PrimaryA1CustomRotation70ConfidenceCount,300000);
        break
      default:
        console.log('Auto Count Search Name is invalid !!!' + AutoCountSearchName);
    }
  }

  public async GetAutoCountSearchName(AutoCountSearchName) {
    let SearchName = '';
    switch (AutoCountSearchName) {
      case 'A1 Original 80%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA1OriginalRotation80ConfidenceName);
        break;
      case 'A1 Original 50%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA1OriginalRotation50ConfidenceName);
        break;
      case 'A1 Original 20%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA1OriginalRotation20ConfidenceName);
        break;
      case 'A1 90 Rotation 90%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA190Rotation90ConfidenceName);
        break;
      case 'A1 90 Rotation 60%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA190Rotation60ConfidenceName);
        break;
      case 'A1 90 Rotation 30%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA190Rotation30ConfidenceName);
        break;
      case 'A1 Custom Rotation 70%':
        SearchName = await this.EventHandler.GetElementText(this.PrimaryA1CustomRotation70ConfidenceName);
        break;
      default:
        console.log('Auto Count Search Name is invalid !!!' + AutoCountSearchName);
    }
    return SearchName;
  }

  public async GetAutoCountSearchCount(AutoCountSearchName) {
    let SearchCount = '';
    switch (AutoCountSearchName) {
      case 'A1 Original 80%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA1OriginalRotation80ConfidenceCount);
        break;
      case 'A1 Original 50%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA1OriginalRotation50ConfidenceCount);
        break;
      case 'A1 Original 20%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA1OriginalRotation20ConfidenceCount);
        break;
      case 'A1 90 Rotation 90%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA190Rotation90ConfidenceCount);
        break;
      case 'A1 90 Rotation 60%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA190Rotation60ConfidenceCount);
        break;
      case 'A1 90 Rotation 30%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA190Rotation30ConfidenceCount);
        break;
      case 'A1 Custom Rotation 70%':
        SearchCount = await this.EventHandler.GetElementText(this.PrimaryA1CustomRotation70ConfidenceCount);
        break;
      default:
        console.log('Auto Count Search Name is invalid !!!' + AutoCountSearchName);
    }
    return SearchCount;
  }
} // end AutoCountPage
