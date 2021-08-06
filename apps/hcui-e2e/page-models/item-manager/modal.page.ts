import { by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class ModalPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  CancelButton = element(by.id('modalCancel'));
  DuplicateNameError = element(by.css('[class="text-danger"]'));
  Modal = element(
    by.css('[class="dx-overlay-wrapper itemManagerDxPopup dx-popup-wrapper dx-overlay-modal dx-overlay-shader"]')
  ).element(by.id('modalForm'));
  SubmitButton = element(by.id('modalSubmit'));
  SubTitle = element(by.id('modalSubTitle'));
  Textbox = element(by.id('itemMgrInput'));
  Title = element(by.id('modalTitle'));

  public async AppendNameInTextbox(value) {
    await this.EnterValueInTextbox(value);
  }

  public async ClickCancelButton() {
    await this.EventHandler.Click(this.CancelButton);
  }

  public async ClickSubmitButton() {
    await this.EventHandler.Click(this.SubmitButton);
  }

  public async EnterValueInTextbox(name: string, isClear?: boolean, isPrepend?: boolean) {
    await this.EventHandler.Click(this.Textbox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.Textbox);
    }
    isPrepend ? await this.EventHandler.SendKeysPrepend(name) : await this.EventHandler.SendKeys(name);
  }

  public async EnterValueInTextboxAndRemoveFocus(name: string) {
    await this.EnterValueInTextbox(name);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async GetCancelButtonText() {
    return await this.EventHandler.GetElementText(this.CancelButton);
  }

  public async GetDuplicateNameErrorText() {
    return this.EventHandler.GetElementText(this.DuplicateNameError);
  }

  public async GetSubmitButtonText() {
    return await this.EventHandler.GetElementText(this.SubmitButton);
  }

  public async GetSubTitleText() {
    return await this.EventHandler.GetElementText(this.SubTitle);
  }

  public async GetTextboxLength() {
    return this.EventHandler.GetElementMaxLength(this.Textbox);
  }

  public async GetTextboxPlaceholder() {
    return this.EventHandler.GetElementPlaceholder(this.Textbox);
  }

  public async GetTitleText() {
    return this.EventHandler.GetElementText(this.Title);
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
    return await this.EventHandler.IsElementEnabled(this.CancelButton);
  }

  public async IsSubmitButtonEnabled() {
    return await this.EventHandler.IsElementEnabled(this.SubmitButton);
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

  public async PrependNameInTextbox(value: string) {
    await this.EnterValueInTextbox(value, false, true);
  }
}
