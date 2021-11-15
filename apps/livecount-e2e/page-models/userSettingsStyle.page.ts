import { protractor, browser, by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class UserSettingsStylePage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  CreateStyleButton = element.all(by.id('createButton'));
  NameTextField = element(by.css('input[formControlname=name]'));
  NameTextFieldUndefinedMessage = element(by.cssContainingText('label', 'Name is required'));
  PointStyleDropdown = element(by.css("[formcontrolname='pointStyle']"))
  ItemToSelectInPointStyleDropdown = element.all(by.css('[class="ng-option"]')); 
  PointStyleDropdownUndefinedMessage = element(by.cssContainingText('label', 'Point Style is required'));
  LinePatternDropdown = element(by.css("[formcontrolname='linePattern']"));
  ItemToSelectInLinePatternDropdown = element.all(by.css('[class="ng-option"]')); 
  LinePatternDropdownUndefinedMessage = element(by.cssContainingText('label', 'Line Pattern is required'));
  PointSizeTextField = element(by.css('input[formControlname=pointSize]'));
  PointSizeTextFieldUndefinedMessage = element(by.cssContainingText('label', 'Point Size is required'));
  PointSizeExceededMessage = element(by.cssContainingText('label', 'Point Size must be a number between 1 and 200'));
  StrokeWidthTextField = element(by.css('input[formControlname=strokeWidth]'));
  StrokeWidthTextFieldUndefinedMessage = element(by.cssContainingText('label', 'Stroke Width is required'));
  StrokeWidthExceededMessage = element(by.cssContainingText('label', 'Stroke Width must be a number between 1 and 50'));
  PointTextTextField = element(by.css('input[formControlname=pointText]'));
  HighlighterWidthTextField = element(by.css('input[formControlname=highlighterWidth]'));
  HighlighterWidthTextFieldUndefinedMessage = element(by.cssContainingText('label', 'Highlighter Width is required'));
  HighlighterWidthExceededMessage = element(by.cssContainingText('label', 'Highlighter Width must be a number between 1 and 50'));
  CreateStyleButtonModal = element(by.className('buttons-section')).element(by.className('btn btn-primary'));
  CancelButtonStylesModal = element(by.className('buttons-section')).element(by.className('btn btn-secondary'));
  StyleRow = element.all(by.css('[class="dx-row dx-data-row dx-column-lines"]'));
  DeleteStyleButton = element(by.id('deleteButton'));
  ConfirmDeleteStyleButton = element(by.id('modalSubmit'));
  StyleName = element.all(by.css('[data-test-field="name"]'));
  PointSize = element.all(by.css('[data-test-field="pointSize"]'));
  StrokeWidth = element.all(by.css('[data-test-field="strokeWidth"]'));
  HighlighterWidth = element.all(by.css('[data-test-field="highlighterWidth"]'));
  TransparencySlider = element(by.css("[formcontrolname='transparency']"))

  public async ClickCreateStyleButton() {
    await this.EventHandler.Click(this.CreateStyleButton);
  }

  public async ClickAndClearCreateStyleTextField(FieldName) {
    switch (FieldName) {
      case 'PointSize':
        await this.PointSizeTextField.click()
        await browser.actions().sendKeys(protractor.Key.BACK_SPACE).perform();
        await browser.actions().sendKeys(protractor.Key.BACK_SPACE).perform();
        break;
      case 'StrokeWidth':
        await this.StrokeWidthTextField.click()
        await browser.actions().sendKeys(protractor.Key.BACK_SPACE).perform();
        await browser.actions().sendKeys(protractor.Key.BACK_SPACE).perform();
        break;
      case 'HighlighterWidth':
        await this.HighlighterWidthTextField.click()
        await browser.actions().sendKeys(protractor.Key.BACK_SPACE).perform();
        await browser.actions().sendKeys(protractor.Key.BACK_SPACE).perform();
        break;
      default:
        console.log('FieldName is invalid !!!' + FieldName);
    }
  }

  public async ClickCreateStyleButtonModal() {
    await this.EventHandler.Click(this.CreateStyleButtonModal);
  }

  public async ClickCancelButtonCreateStylesModal() {
    await this.EventHandler.Click(this.CancelButtonStylesModal)
  }

  public async GetTextFailedFieldValidation(FieldName) {
    let validationMessage = '';

    switch (FieldName) {
      case 'NameUndefined':
        validationMessage = await this.EventHandler.GetElementText(this.NameTextFieldUndefinedMessage);
        break;
      case 'PointStyleUndefined':
        validationMessage = await this.EventHandler.GetElementText(this.PointStyleDropdownUndefinedMessage);
        break;
      case 'LinePatternUndefined':
        validationMessage = await this.EventHandler.GetElementText(this.LinePatternDropdownUndefinedMessage);
        break;
      case 'PointSizeUndefined':
        validationMessage = await this.EventHandler.GetElementText(this.PointSizeTextFieldUndefinedMessage);
        break;
      case 'PointSizeExceeded':
        validationMessage = await this.EventHandler.GetElementText(this.PointSizeExceededMessage);
        break;
      case 'StrokeWidthUndefined':
        validationMessage = await this.EventHandler.GetElementText(this.StrokeWidthTextFieldUndefinedMessage);
        break;
      case 'StrokeWidthExceeded':
        validationMessage = await this.EventHandler.GetElementText(this.StrokeWidthExceededMessage);
        break;
      case 'HighlighterWidthUndefined':
        validationMessage = await this.EventHandler.GetElementText(this.HighlighterWidthTextFieldUndefinedMessage);
        break;
      case 'HighlighterWidthExceeded':
        validationMessage = await this.EventHandler.GetElementText(this.HighlighterWidthExceededMessage);
        break;
      default:
        console.log('FieldName is invalid !!!' + FieldName);
    }
    return validationMessage;
  };

  public async ClickStyleRow(rowNumber) {
    await this.EventHandler.Click(this.StyleRow.get(rowNumber));
  };

  public async ClickDeleteStyleButton() {
    await this.EventHandler.Click(this.DeleteStyleButton);
  };

  public async ClickConfirmDeleteStyleButton() {
    await this.EventHandler.Click(this.ConfirmDeleteStyleButton);
  };
     
  public async ReturnStyleName(index) {
    return await this.EventHandler.GetElementText(this.StyleName, index);
  };

  public async ReturnPointSize(index) {
    return await this.EventHandler.GetElementText(this.PointSize, index);
  };

  public async ReturnStrokeWidth(index) {
    return await this.EventHandler.GetElementText(this.StrokeWidth, index);
  };

  public async ReturnHighlighterWidth(index) {
    return await this.EventHandler.GetElementText(this.HighlighterWidth, index);
  };

  public async SetTransparencySliderValue(transparencyValue) {
    // Slider values to be entered for transparency %
      //  50 = 10%
      //  95 = 20%
      // 138 = 30%
      // 181 = 40%
      // 224 = 50%
      // 267 = 60%
      // 310 = 70%
      // 353 = 80%
    await browser.actions().mouseMove(this.TransparencySlider, {x:0, y:0}).perform();
    await browser.actions().mouseDown().perform();
    await browser.actions().mouseMove(this.TransparencySlider, {x:transparencyValue, y:0}).perform();
    await browser.actions().mouseUp().perform();
  };

} // end UserSettingsStylePage
