import { browser, by, ElementFinder, ElementArrayFinder } from "protractor";
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { GridsPage, Grids } from "../../common/pages/grids.page";

export enum ContentSearchGridColumns {
  "Description" = "description",
  "CatalogueNumber" = "catalogueNumber",
  "Size" = "size",
  "Finish" = "finish",
  "Price" = "price",
  "Per" = "per",
}
export class SearchAndCreateNewItemPopUpPage {
  searchAndCreateNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title","Let's see if this item already exists"));
  busyindicator = browser.element(by.css('#searchSpinner [data-test="mep-busy-spinner"]'));
  searchInputBox = browser.element(by.id('contentSearchInput'));
  searchButton = browser.element(by.id('btnSearch'));
  clearButton = browser.element(by.id('btnClear'));
  cancelButton = browser.element(by.id('btnCancel'));

  contentSearchResultsGrid = browser.element(by.id('contentSearchResultsGrid'));
  contentSearchDataTable = this.contentSearchResultsGrid.element(by.css('div[class^="dx-datagrid-rowsview"]')).element(by.tagName('table')).element(by.tagName("tbody"));
  allDataRows= this.contentSearchDataTable.all(by.css('tr[class^="dx-row dx-data-row"]'));

  headerRowTable = this.contentSearchResultsGrid.element(by.css('[class^="dx-datagrid-headers"]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
  headerRow = this.headerRowTable.element(by.css('tr[class^="dx-row dx-column-lines"]'));
  allColumnsInHeaderRow = this.headerRow.all(by.tagName('td'));

  noResultsFound = browser.element(by.cssContainingText('span.dx-datagrid-nodata','No results found'));

  allPages = this.contentSearchResultsGrid.element(by.css('div[class="dx-pages"]')).all(by.css('div[class^="dx-page"]'));
  dataGridPager = this.contentSearchResultsGrid.element(by.css('div[class^="dx-datagrid-pager"]'));

  getGridCell(rowNumber: number, column): ElementFinder {
    return this.contentSearchResultsGrid.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
  }

  getColumnElementsForAllRows(column): ElementArrayFinder {
    return this.contentSearchResultsGrid.all(by.css('[data-test-field="' + column + '"]'));
  }

  async enterSearchText(searchString: string): Promise<void> {
    await this.searchInputBox.click();
    await this.searchInputBox.clear();
    await this.searchInputBox.sendKeys(searchString);
  }

  async isBusyIndicatorDisplayed(): Promise<boolean> {
    return await this.busyindicator.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isPagerDisplayed(): Promise<boolean> {
    return this.dataGridPager.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async getNumberOfPages(): Promise<number> {
    return await this.allPages.count();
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

  async clickOnSearchButton(): Promise<void> {
    await this.searchButton.click();
  }

  async isNoSearchResultDisplayed(): Promise<boolean> {
    return await this.noResultsFound.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async isSearchInputBoxDisplayed(): Promise<boolean> {
    return await this.searchInputBox.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async isSearchButtonDisplayed(): Promise<boolean> {
    return await this.searchButton.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }
}