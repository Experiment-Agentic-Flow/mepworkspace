import { browser, by, ElementFinder, ElementArrayFinder } from "protractor";

export enum ContentSearchGridColumns {
  "Description" = "description",
  "CatalogueNumber" = "catalogueNumber",
  "Size" = "size",
  "Finish" = "finish",
  "Price" = "price",
  "Per" = "per",
}
export class SearchAndCreateNewItemPopUpPage {
  searchAndCreateNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title", "Let's see if this item already exists"));
  searchInputBox = browser.element(by.id('contentSearchInput'));
  searchButton = browser.element(by.id('btnSearch'));
  clearButton = browser.element(by.id('btnClear'));
  cancelButton = browser.element(by.id('btnCancel'));

  contentSearchResultsGrid = browser.element(by.id('contentSearchResultsGrid'));
  contentSearchDataTable = this.contentSearchResultsGrid.element(by.css('div[class^="dx-datagrid-rowsview"]')).element(by.tagName('table')).element(by.tagName("tbody"));

  headerRowTable = this.contentSearchResultsGrid.element(by.css('[class^="dx-datagrid-headers"]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
  headerRow = this.headerRowTable.element(by.css('tr[class^="dx-row dx-column-lines"]'));
  allColumnsInHeaderRow = this.headerRow.all(by.tagName('td'));

  // dataRowsTable = this.contentSearchResultsGrid.element(by.css('[class^="dx-datagrid-rowsview"]')).element(by.css('table[class^="dx-datagrid-table"]'));
  // allDataRows = this.dataRowsTable.all(by.css('[class^="dx-row dx-data-row"]'));

  // private getAllCellElementsForColumn(column: ContentSearchGridColumns): ElementArrayFinder {
  //   return this.contentSearchResultsGrid.all(by.css('[data-test-field="' + column + '"]'));
  // }

  getGridCell(rowIndex: number, column): ElementFinder {
    return this.contentSearchResultsGrid.all(by.css('[data-test-field="' + column + '"]')).get(rowIndex);
  }

  // private async getAllCellValuesForColumn(column: ContentSearchGridColumns): Promise<any[]> {
  //   const cells = await this.getAllCellElementsForColumn(column);
  //   const allCellValues = [];
  //   for (let i = 0; i < cells.length; i++) {
  //     await browser.executeScript('arguments[0].scrollIntoView()', cells[i]);
  //     allCellValues.push(await cells[i].getText());
  //   }

  //   await browser.executeScript('arguments[0].scrollIntoView()', cells[0])
  //   return allCellValues;
  // }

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

  async isSearchInputBoxDisplayed(): Promise<boolean> {
    return await this.searchInputBox.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isSearchButtonDisplayed(): Promise<boolean> {
    return await this.searchButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async getAllColumnNames(): Promise<string[]> {
    const columnNames: string[] = [];
    for (let i = 0; i <= await this.allColumnsInHeaderRow.count() - 1; i++) {
      const columnName = await this.allColumnsInHeaderRow.get(i).getText();
      columnNames.push(columnName);
    }
    return columnNames;
  }
}