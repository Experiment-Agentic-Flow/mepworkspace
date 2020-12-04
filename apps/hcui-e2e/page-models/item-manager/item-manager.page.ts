import { by, element, browser, protractor } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export class ItemManagerPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  // TODO: Remove this variable once the issue has been resolved
  AddNewButton = element(by.id('itemMgrAddNewDropDown'));
  AddNewButtonOldId = element(by.id('itemMgrAddNew'));
  AddNewFolderButton = element(by.id('addNewFolderOption'));
  AddNewItemListButton = element(by.id('addNewItemListOption'));
  AddNewTakeoffListButton = element(by.id('Takeoff Lists'));
  DeleteButton = element(by.id('deleteButton'));
  DeleteButtonPopup = element(by.css('[aria-label="Delete"]'));
  EditNameButton = element(by.id('editNameButton'));
  FirstFolderDisplayed = element(by.css('[class="ticons ticons-folder"]'));
  FirstItemListDisplayed = element(by.css('[class="item-list-icon"]'));

  // TODO: Remove method once element id for addNewButton is resolved
  public async ClickAddNewButtonOldId() {
    await this.EventHandler.Click(this.AddNewButtonOldId);
  }

  public async ClickAddNewButton() {
    await this.EventHandler.Click(this.AddNewButton);
  }

  public async ClickAddNewFolderButton() {
    await this.EventHandler.Click(this.AddNewFolderButton);
  }

  public async ClickAddNewItemListButton() {
    await this.EventHandler.Click(this.AddNewItemListButton);
  }

  public async ClickAddNewTakeoffListButton() {
    await this.EventHandler.Click(this.AddNewTakeoffListButton);
  }

  public async ClickDeleteButton() {
    await this.EventHandler.Click(this.DeleteButton);
  }

  public async ClickDeleteButtonPopup() {
    await this.EventHandler.Click(this.DeleteButtonPopup);
  }

  public async ClickFirstFolderDisplayed() {
    await this.EventHandler.Click(this.FirstFolderDisplayed);
  }

  public async DoubleClickFirstFolderDisplayed() {    
    await browser
      .actions()
      .mouseMove(this.FirstFolderDisplayed)
      .perform()
      .then(async function(x) {
        await browser
          .actions()          
          .doubleClick(protractor.Button.LEFT)
          .perform();
      });
  }

  public async ClickFirstItemListDisplayed() {
    await this.EventHandler.Click(this.FirstItemListDisplayed);
  }

  public async DoubleClickFirstItemListDisplayed() {
    await browser
      .actions()
      .mouseMove(this.FirstItemListDisplayed)
      .perform()
      .then(async function(x) {
        await browser
          .actions()          
          .doubleClick(protractor.Button.LEFT)
          .perform();
      });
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
    await this.BrowserWaitHelper.BrowserWaitForElementToBeClickable(this.EditNameButton);
  }
}
