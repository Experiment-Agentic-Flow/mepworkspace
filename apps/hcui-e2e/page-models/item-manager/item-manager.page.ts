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
  AllFoldersDisplayed = element.all(by.css('[class^="folder-text sort-order"]'));
  AllInactiveBreadcrumbs = element.all(by.css('[class="breadcrumb-inactive"]'));
  AllItemListDisplayed = element.all(by.css('[class^="list-text no-selection"]'));
  DeleteButton = element(by.id('deleteButton'));
  DeleteButtonPopup = element(by.css('[aria-label="Delete"]'));
  EditNameButton = element(by.id('editNameButton'));
  FirstFolderDisplayed = element.all(by.css('[class="ticons ticons-folder"]')).get(0);
  FirstItemListDisplayed = element.all(by.css('[class="item-list-icon"]')).get(0);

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

  public async ClickEditNameButton() {
    await this.EventHandler.Click(this.EditNameButton);
  }

  public async ClickFirstFolderDisplayed() {
    await this.EventHandler.Click(this.FirstFolderDisplayed);
  }

  public async ClickAnyInactiveBreadcrumb(inactiveBreadcrumbName) {
    const countOfAllInactiveBreadcrumbsFound = await this.EventHandler.CountOfElements(this.AllInactiveBreadcrumbs);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllInactiveBreadcrumbsFound; i++) {
      const inactiveBreadcrumbFound = await this.EventHandler.GetElementText(this.AllInactiveBreadcrumbs, i);
      if (inactiveBreadcrumbFound === inactiveBreadcrumbName) {
        await this.EventHandler.Click(this.AllInactiveBreadcrumbs.get(i));
      }
    }
  }

  public async DoubleClickAnyFolderDisplayed(folderName) {
    const countOfAllFoldersFound = await this.EventHandler.CountOfElements(this.AllFoldersDisplayed);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllFoldersFound; i++) {
      const folderFound = await this.EventHandler.GetElementText(this.AllFoldersDisplayed, i);
      if (folderFound === folderName) {
        await browser
          .actions()
          .mouseMove(this.AllFoldersDisplayed.get(i))
          .perform()
          .then(async function(x) {
            await browser
              .actions()
              .doubleClick(protractor.Button.LEFT)
              .perform();
          });
        break;
      }
    }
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

  public async SelectItemListDisplayed(itemListName) {
    const countOfAllItemsFound = await this.EventHandler.CountOfElements(this.AllItemListDisplayed);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllItemsFound; i++) {
      const itemFound = await this.EventHandler.GetElementText(this.AllItemListDisplayed, i);
      if (itemFound === itemListName) {
        await browser
          .actions()
          .mouseMove(this.AllItemListDisplayed.get(i))
          .perform()
          .then(async function(x) {
            await browser
              .actions()
              .click(protractor.Button.LEFT)
              .perform();
          });
        break;
      }
    }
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

  public async DoubleClickSpecificItemListDisplayed(itemListName) {
    const countOfAllItemsFound = await this.EventHandler.CountOfElements(this.AllItemListDisplayed);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllItemsFound; i++) {
      const itemFound = await this.EventHandler.GetElementText(this.AllItemListDisplayed, i);
      if (itemFound === itemListName) {
        await browser
          .actions()
          .mouseMove(this.AllItemListDisplayed.get(i))
          .perform()
          .then(async function(x) {
            await browser
              .actions()
              .doubleClick(protractor.Button.LEFT)
              .perform();
          });
        break;
      }
    }
  }

  public async ReturnAllFolderNameDisplayedText(index) {
    return await this.EventHandler.GetElementText(this.AllFoldersDisplayed, index);
  };

  public async ReturnAllItemListDisplayedText(index) {
    return await this.EventHandler.GetElementText(this.AllItemListDisplayed, index);
  };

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

  public async ReturnCountOfAllItemListDisplayed() {
    return await this.EventHandler.CountOfElements(this.AllItemListDisplayed);
  }

  public async ReturnCountOfAllFoldersDisplayed() {
    return await this.EventHandler.CountOfElements(this.AllFoldersDisplayed);
  }

  public async WaitForEditNameButtonToBeClickable() {
    await this.BrowserWaitHelper.BrowserWaitForElementToBeClickable(this.EditNameButton);
  }
}
