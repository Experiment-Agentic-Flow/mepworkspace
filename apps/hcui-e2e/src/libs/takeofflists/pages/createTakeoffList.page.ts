import { browser, by, ElementFinder } from "protractor";

export class CreateTakeoffListPage {
  createTakeoffListInputBox = browser.element(by.id('itemMgrInput'));
  cancelButton = browser.element(by.id('modalCancel'));
  createTakeoffListButton = browser.element(by.id('modalSubmit'));
  takeoffListNameInputBox = browser.element(by.id('itemMgrInput'));

  async clickCancelButton(): Promise<void> {
    await this.cancelButton.click();
  }

  async clickCreateTakeoffListButton(): Promise<void> {
    await this.createTakeoffListButton.click();
  }

  async enterTakeoffListName(takeoffListName: string): Promise<void> {
    await this.takeoffListNameInputBox.sendKeys(takeoffListName);
  }

}