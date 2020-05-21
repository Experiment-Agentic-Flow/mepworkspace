import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export const _timeout: number = 60000;

export class ItemManagerPage {
  // TODO: Remove this variable once the issue has been resolved
  AddNewButtonOldId = element(by.id('itemMgrAddNew'));
  AddNewButton = element(by.id('itemMgrAddNewDropDown'));
  AddNewFolderButton = element(by.id('addNewFolderOption'));
  AddNewItemListButton = element(by.id('addNewItemListOption'));
  AddNewTakeoffListButton = element(by.id('Takeoff Lists'));
  EditNameButton = element(by.id('editNameButton'));

  // TODO: Remove method once element id for addNewButton is resolved
  public async ClickAddNewButtonOldId(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddNewButtonOldId);
    await this.AddNewButtonOldId.click();
  }

  public async ClickAddNewButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddNewButton);
    await this.AddNewButton.click();
  }

  public async ClickAddNewFolderButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddNewFolderButton);
    await this.AddNewFolderButton.click();
  }

  public async ClickAddNewItemListButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddNewItemListButton);
    await this.AddNewItemListButton.click();
  }

  public async ClickAddNewTakeoffListButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddNewTakeoffListButton);
    await this.AddNewTakeoffListButton.click();
  }

  public async IsAddNewButtonDisplayed(): Promise<boolean> {
    return await this.AddNewButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsAddNewFolderButtonDisplayed(): Promise<boolean> {
    return await this.AddNewFolderButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async WaitForEditNameButtonToBeClickable(): Promise<any> {
    await _browserWaitHelper.BrowserWaitForElementToBeClickable(this.EditNameButton);
  }
}
