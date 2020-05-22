import { by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../common/event-handler';

export var _eventHandler: EventHandler = new EventHandler();

export class ModalPage {
  CancelButton = element(by.id('modalCancel'));
  DuplicateNameError = element(by.css('[class="text-danger"]'));
  Modal = element(by.id('modalContainer'));
  SubmitButton = element(by.id('modalSubmit'));
  SubTitle = element(by.id('modalSubTitle'));
  Textbox = element(by.id('itemMgrInput'));
  Title = element(by.id('modalTitle'));

  public async AppendNameInTextbox(value) {
    await this.EnterValueInTextbox(value);
  }

  public async ClickCancelButton() {
    await _eventHandler.Click(this.CancelButton);
  }

  public async ClickSubmitButton() {
    await _eventHandler.Click(this.SubmitButton);
  }

  public async EnterValueInTextbox(name, isClear?: boolean, isPrepend?: boolean) {
    await _eventHandler.Click(this.Textbox);
    if (isClear) {
      await _eventHandler.ClearAndClick(this.Textbox);
    }
    isPrepend ? await _eventHandler.SendKeysPrepend(name) : await _eventHandler.SendKeys(name);
  }

  public async EnterValueInTextboxAndRemoveFocus(name) {
    await this.EnterValueInTextbox(name);
    await _eventHandler.SendKeys(protractor.Key.TAB);
  }

  public async GetCancelButtonText() {
    return await _eventHandler.GetElementText(this.CancelButton);
  }

  public async GetDuplicateNameErrorText() {
    return _eventHandler.GetElementText(this.DuplicateNameError);
  }

  public async GetSubmitButtonText() {
    return await _eventHandler.GetElementText(this.SubmitButton);
  }

  public async GetSubTitleText() {
    return await _eventHandler.GetElementText(this.SubTitle);
  }

  public async GetTextboxLength() {
    return _eventHandler.GetElementMaxLength(this.Textbox);
  }

  public async GetTextboxPlaceholder() {
    return _eventHandler.GetElementPlaceholder(this.Textbox);
  }

  public async GetTitleText() {
    return _eventHandler.GetElementText(this.Title);
  }

  public async IsDuplicateNameErrorDisplayed() {
    return await this.DuplicateNameError.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsCancelButtonEnabled() {
    return await _eventHandler.IsElementEnabled(this.CancelButton);
  }

  public async IsSubmitButtonEnabled() {
    return await _eventHandler.IsElementEnabled(this.SubmitButton);
  }

  public async IsNewFolderModalDisplayed() {
    return await this.Modal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsNewItemListModalDisplayed() {
    return await this.IsNewFolderModalDisplayed();
  }

  public async IsNewTakeoffListModalDisplayed() {
    return await this.IsNewFolderModalDisplayed();
  }

  public async PrependNameInTextbox(value) {
    await this.EnterValueInTextbox(value, false, true);
  }
}
