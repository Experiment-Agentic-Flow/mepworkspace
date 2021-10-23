import { protractor, browser, by, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class UserSettingsStylePage {
  constructor() {
    this.EventHandler = new EventHandler();
  }
  EventHandler: EventHandler;

  //element locators
  CreateStyleButton = element.all(by.id('createButton'));
  PointSizeTextField = element(by.css('input[formControlname=pointSize]'));
  NameTextField = element(by.css('input[formControlname=name]'));
  StrokeWidthTextField = element(by.css('input[formControlname=strokeWidth]'));
  HighlighterWidthTextField = element(by.css('input[formControlname=highlighterWidth]'));
  CreateStyleButtonModal = element(by.className('buttons-section')).element(by.className('btn btn-primary'));
  CancelButtonModal = element(by.className('buttons-section')).element(by.className('btn btn-secondary'));
  NameTextFieldValidationMessage = element(by.xpath("//label[contains(.,'Name is required')]"));
  PointStyleDropdownValidationMessage = element(by.xpath("//label[contains(.,'Point Style is required')]"));
  LinePatternDropdownValidationMessage = element(by.xpath("//label[contains(.,'Line Pattern is required')]"));
  PointSizeTextFieldValidationMessage = element(by.xpath("//label[contains(.,'Point Size is required')]"));
  StrokeWidthTextFieldValidationMessage = element(by.xpath("//label[contains(.,'Stroke Width is required')]"));
  HighlighterWidthTextFieldValidationMessage = element(by.xpath("//label[contains(.,'Highlighter Width is required')]"));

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

  public async ClickCancelButtonModal() {
    await this.EventHandler.Click(this.CancelButtonModal)
  }

  public async GetTextFailedFieldValidation(FieldName) {
    let validationMessage = '';

    switch (FieldName) {
      case 'Name':
        validationMessage = await this.EventHandler.GetElementText(this.NameTextFieldValidationMessage);
        break;
      case 'PointStyle':
        validationMessage = await this.EventHandler.GetElementText(this.PointStyleDropdownValidationMessage);
        break;
      case 'LinePattern':
        validationMessage = await this.EventHandler.GetElementText(this.LinePatternDropdownValidationMessage);
        break;
      case 'PointSize':
        validationMessage = await this.EventHandler.GetElementText(this.PointSizeTextFieldValidationMessage);
        break;
      case 'StrokeWidth':
        validationMessage = await this.EventHandler.GetElementText(this.StrokeWidthTextFieldValidationMessage);
        break;
      case 'HighlighterWidth':
        validationMessage = await this.EventHandler.GetElementText(this.HighlighterWidthTextFieldValidationMessage);
        break;
      default:
        console.log('FieldName is invalid !!!' + FieldName);
    }
    return validationMessage;
  }
} // end UserSettingsStylePage
