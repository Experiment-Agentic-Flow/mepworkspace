import { browser, by } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { CreateNewItemPopUpPage } from "./createNewItemPopUp.page";

export class SearchAndCreateNewItemPopUpPage {
  searchAndCreateNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title","Let's see if this item already exists"));
  createNewItemButton = browser.element(by.id('btnCreateItem'));
  searchInputBox = browser.element(by.id('contentSearchInput'));
  searchButton = browser.element(by.id('btnSearch'));
  clearButton = browser.element(by.id('btnClear'));
  cancelButton = browser.element(by.id('btnCancel'));
  contentSearchResultsGrid = browser.element(by.id('contentSearchResultsGrid'));

  headerRowTable = this.contentSearchResultsGrid.element(by.css('[class^="dx-datagrid-headers"]')).element(by.css('table[class^="dx-datagrid-table"]'));
  headerRow = this.headerRowTable.element(by.css('tr[class^="dx-row dx-column-lines"]'));

  dataRowsTable = this.contentSearchResultsGrid.element(by.css('[class^="dx-datagrid-rowsview"]')).element(by.css('table[class^="dx-datagrid-table"]'));
  allDataRows = this.dataRowsTable.all(by.css('[class^="dx-row dx-data-row"]'));

  async clickCreateNewItemButton(): Promise<void> {
    const createNewItemPopUpPage = new CreateNewItemPopUpPage();

    await this.createNewItemButton.click();
    await browserWaitUntilElementIsClickable(createNewItemPopUpPage.createNewItemButton, 120000);
  }

  async enterSearchText(searchString: string): Promise<void> { 
    await this.searchInputBox.click();
    await this.searchInputBox.clear();
    await this.searchInputBox.sendKeys(searchString);
  }

  async getTextInSeachInputBox(): Promise<string> {
    return await this.searchInputBox.getAttribute('value');
  }

  async clearSearch(): Promise<void> {
    await this.clearButton.click();
  }

  async cancelSearch(): Promise<void> {
    await this.cancelButton.click();
  }
}