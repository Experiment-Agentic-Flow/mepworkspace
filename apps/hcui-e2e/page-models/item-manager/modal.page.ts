import { browser, by, element, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export const _timeout: number = 60000;

export class ModalPage {
  DuplicateNameError = element(by.css('[class="text-danger"]'));
  Modal = element(by.id('modalContainer'));
  ModalCancelButton = element(by.id('modalCancel'));
  ModalLabel = element(by.id('modalSubTitle'));
  ModalSubmitButton = element(by.id('modalSubmit'));
  ModalTextbox = element(by.id('itemMgrInput'));
  ModalTitle = element(by.id('modalTitle'));

  public async AppendNameInTextbox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalTextbox);
    await this.ModalTextbox.sendKeys(value);
  }

  public async ClickModalCancelButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalCancelButton);
    await this.ModalCancelButton.click();
  }

  public async ClickModalSubmitButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalSubmitButton);
    await this.ModalSubmitButton.click();
  }

  public async EnterNameInTextbox(name): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalTextbox);
    await this.ModalTextbox.clear();
    await this.ModalTextbox.sendKeys(name);
  }

  public async EnterNameInTextboxAndRemoveFocus(name): Promise<any> {
    await this.EnterNameInTextbox(name);
    await this.ModalTextbox.sendKeys(protractor.Key.TAB);
  }

  public async GetModalSubmitButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalSubmitButton);
    return await this.ModalSubmitButton.getText();
  }

  public async GetModalCancelButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalCancelButton);
    return await this.ModalCancelButton.getText();
  }

  public async GetModalLabel(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalLabel);
    return await this.ModalLabel.getText();
  }

  public async GetModalTextbox(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalTextbox);
    return await this.ModalTextbox.getAttribute('placeholder');
  }

  public async GetModalTextboxLength(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalTextbox);
    return await this.ModalTextbox.getAttribute('maxlength');
  }

  public async GetModalTitle(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalTitle);
    return await this.ModalTitle.getText();
  }

  public async IsDuplicateNameErrorDisplayed(): Promise<boolean> {
    return await this.DuplicateNameError.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsModalSubmitButtonEnabled(): Promise<boolean> {
    return await this.ModalSubmitButton.isEnabled().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsNewFolderModalDisplayed(): Promise<boolean> {
    return await this.Modal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsNewItemListModalDisplayed(): Promise<boolean> {
    return await this.IsNewFolderModalDisplayed();
  }

  public async IsNewTakeoffListModalDisplayed(): Promise<boolean> {
    return await this.IsNewFolderModalDisplayed();
  }

  public async PrependNameInTextbox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ModalTextbox);
    // Set the cursor to the beginning of the existing text and add value
    await browser
      .actions()
      .sendKeys(protractor.Key.HOME)
      .sendKeys(value)
      .perform();
  }
}
