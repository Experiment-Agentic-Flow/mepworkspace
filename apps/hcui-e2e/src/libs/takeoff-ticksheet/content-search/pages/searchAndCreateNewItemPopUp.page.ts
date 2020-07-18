import { browser, by } from "protractor";
import { CommonGridsPage } from "../../../common/pages/common-grids.page";
import { browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from "../../../common/utils/browser-wait-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";

export enum UKGridColumns {
  "Description" = "description",
  "CatalogueNumber" = "catalogueNumber",
  "Size" = "size",
  "Finish" = "finish",
  "Price" = "price",
  "Per" = "per",
}

export enum USGridColumns {
}

export class ContentSearchResultsGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
    super(gridId, columns, addButtonId, deleteButtonId)
  }
}

const ticksheetPage = new TicksheetPage();

export class SearchAndCreateNewItemPopUpPage {
  get grid(): ContentSearchResultsGrid {
    let contentSearchResultsGrid;
    if (browser.params.login.region === "UK") {
      contentSearchResultsGrid = new ContentSearchResultsGrid('contentSearchResultsGrid', UKGridColumns, '', '');
    }
    else {
      contentSearchResultsGrid = new ContentSearchResultsGrid('contentSearchResultsGrid', USGridColumns, '', '');
    }
    return contentSearchResultsGrid;
  }

  searchAndCreateNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title","Let's see if this item already exists"));
  busyindicator = browser.element(by.css('#searchSpinner [data-test="mep-busy-spinner"]'));
  searchInputBox = browser.element(by.id('contentSearchInput'));
  clearButton = browser.element(by.id('btnClear'));
  searchButton = browser.element(by.id('btnSearch'));
  takeoffItemButton = browser.element(by.id('add-search-item'));

  async enterSearchText(searchString: string): Promise<void> {
    await this.searchInputBox.click();
    await this.searchInputBox.clear();
    await this.searchInputBox.sendKeys(searchString);
  }

  async clickOnSearchButton(): Promise<void> {
    await this.searchButton.click();
  }
  
  async clearSearch(): Promise<void> {
    await this.clearButton.click();
  }

  async clickTakeoffItemButton(): Promise<void> {
    await this.takeoffItemButton.click();
    await browserWaitUntilInvisibilityOf(this.searchAndCreateNewItemPopUp, 1500);
    await browserWaitUntilInvisibilityOf(this.busyindicator, 12000);
    await browserWaitUntilElementIsClickable(ticksheetPage.endTakeoffButton, 10000);
  }
}