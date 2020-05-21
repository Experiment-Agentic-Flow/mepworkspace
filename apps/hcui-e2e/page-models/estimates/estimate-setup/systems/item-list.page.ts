import { browser, by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class ItemListPage {
  AddItemListButton = element(by.id('btnAddMaterialNew'));
  CancelButton = element(by.id('btnCancelSystem'));
  ItemListNameDropdownArrow = element.all(by.css('[class="dx-dropdowneditor-icon"]'));
  ItemlistNames = element.all(by.css('[class="dx-texteditor-input"]'));
  SaveSystemButton = element(by.id('btnSaveSystem'));
  TrashIcon = element.all(by.css('[class="ticons ticons-trash_outline"]'));

  // Edit item list dropdown - item list names
  CopperTypeL955SolderItemListDropdown = element.all(
    by.css('[class="dx-template-wrapper dx-item-content dx-list-item-content"]')
  );
  ForgedSteel3000ThreadItemListDropdown = element.all(
    by.css('[class="dx-template-wrapper dx-item-content dx-list-item-content"]')
  );

  public async ClickAddItemListButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddItemListButton);
    await this.AddItemListButton.click();
  }

  public async ClickAddThisSystemButton(): Promise<any> {
    await this.ClickSaveChangesButton();
  }

  public async ClickCancelButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CancelButton);
    await this.CancelButton.click();
  }

  public async ClickSaveChangesButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SaveSystemButton);
    await this.SaveSystemButton.click();
  }

  public async ClickTrashIcon(rowNumber): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TrashIcon);
    await this.TrashIcon.get(rowNumber).click();
  }

  public async ClickItemListNameDropdownArrow(rowNumber): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ItemListNameDropdownArrow);
    await this.ItemListNameDropdownArrow.get(rowNumber).click();
  }

  public async SelectCopperTypeL955SolderItemListDropdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CopperTypeL955SolderItemListDropdown);
    // The purpose of this is to scroll down in the list so that Copper, Type L, 95/5 Solder is visible to select
    await browser
      .actions()
      .mouseMove(this.CopperTypeL955SolderItemListDropdown.get(20))
      .perform();

    let index = 0;
    let count = await this.CopperTypeL955SolderItemListDropdown.count();

    // The purpose of the for loop is to find Copper, Type L, 95/5 Solder and get the index so it can be clicked
    for (let i = 0; i < count; i++) {
      index = await this.CopperTypeL955SolderItemListDropdown.get(i)
        .getText()
        .then(function(test) {
          if (test == 'Copper, Type L, 95/5 Solder') {
            index = i;
          }

          return index;
        });
    }
    this.CopperTypeL955SolderItemListDropdown.get(index).click();
  }

  public async selectForgedSteel3000ThreadPicklistDropdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ForgedSteel3000ThreadItemListDropdown);
    await browser
      .actions()
      .mouseMove(this.ForgedSteel3000ThreadItemListDropdown.get(35))
      .perform();

    let index = 0;
    let count = await this.ForgedSteel3000ThreadItemListDropdown.count();

    for (let i = 0; i < count; i++) {
      index = await this.ForgedSteel3000ThreadItemListDropdown.get(i)
        .getText()
        .then(function(test) {
          if (test == 'Forged Steel, 3000#, Thread') {
            index = i;
          }

          return index;
        });
    }

    this.ForgedSteel3000ThreadItemListDropdown.get(index).click();
  }

  public async returnSpecificPicklistItem(rowNumber): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ItemlistNames);
    return await this.ItemlistNames.get(rowNumber).getAttribute('value');
  }
} // end ItemListPage
