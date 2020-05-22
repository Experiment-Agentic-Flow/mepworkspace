import { by, element } from 'protractor/built';
import { EventHandler } from '../../common/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _eventHandler: EventHandler = new EventHandler();

export class ItemManagerPage {
  // TODO: Remove this variable once the issue has been resolved
  AddNewButtonOldId = element(by.id('itemMgrAddNew'));
  AddNewButton = element(by.id('itemMgrAddNewDropDown'));
  AddNewFolderButton = element(by.id('addNewFolderOption'));
  AddNewItemListButton = element(by.id('addNewItemListOption'));
  AddNewTakeoffListButton = element(by.id('Takeoff Lists'));
  EditNameButton = element(by.id('editNameButton'));

  // TODO: Remove method once element id for addNewButton is resolved
  public async ClickAddNewButtonOldId() {
    await _eventHandler.Click(this.AddNewButtonOldId);
  }

  public async ClickAddNewButton() {
    await _eventHandler.Click(this.AddNewButton);
  }

  public async ClickAddNewFolderButton() {
    await _eventHandler.Click(this.AddNewFolderButton);
  }

  public async ClickAddNewItemListButton() {
    await _eventHandler.Click(this.AddNewItemListButton);
  }

  public async ClickAddNewTakeoffListButton() {
    await _eventHandler.Click(this.AddNewTakeoffListButton);
  }

  public async IsAddNewButtonDisplayed() {
    return await this.AddNewButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async IsAddNewFolderButtonDisplayed() {
    return await this.AddNewFolderButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async WaitForEditNameButtonToBeClickable() {
    await _browserWaitHelper.BrowserWaitForElementToBeClickable(this.EditNameButton);
  }
}
