import { browser, by } from "protractor";
import { CommonGridsPage } from "../../../common/pages/common-grids.page";
import { browserWaitUntilInvisibilityOf } from "../../../common/utils/browser-wait-helper.util";

export enum UKGridColumns {
  "Description" = "description",
  "CatalogueNumber" = "catalogueNumber",
  "Size" = "size",
  "Finish" = "finish",
  "Price" = "price",
  "Per" = "per",
}

export enum SwissGridColumns {
  "CatalogueNumber" = "catalogueNumber",
  "Description" = "description",
  "Finish" = "finish",
  "Manufacturer" = "manufacturer",  
  "Price(CHF)" = "price",
  "Per" = "per",
}

export enum USGridColumns {
}

export class ContentSearchResultsGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
    super(gridId, columns, addButtonId, deleteButtonId)
  }
}

export class ContentSearchPage {
  get grid(): ContentSearchResultsGrid {
    let contentSearchResultsGrid;
    switch(browser.params.login.region){
      case 'Swiss':
        contentSearchResultsGrid = new ContentSearchResultsGrid('contentSearchResultsGrid', SwissGridColumns, '', '');
        break;
      case 'UK':
        contentSearchResultsGrid = new ContentSearchResultsGrid('contentSearchResultsGrid', UKGridColumns, '', '');
        break;
      case 'US':
        contentSearchResultsGrid = new ContentSearchResultsGrid('contentSearchResultsGrid', USGridColumns, '', '');
        break;
    }
    return contentSearchResultsGrid;
  }

  searchAndCreateNewItemPopUp = browser.element(by.cssContainingText("div.popup-center-title","Let's see if this item already exists"));
  busyIndicator = browser.element(by.css('#searchSpinner [data-test="mep-busy-spinner"]'));
  searchInputBox = browser.element(by.id('contentSearchInput'));
  clearButton = browser.element(by.id('btnClear'));
  searchButton = browser.element(by.id('btnSearch'));
  takeoffItemButton = browser.element(by.id('add-search-item'));
  createNewItemButton = browser.element(by.id('create-new-item'));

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
    await browserWaitUntilInvisibilityOf(this.busyIndicator, 12000);
  }

  async clickCreateNewItemButton(): Promise<void> {
    await this.createNewItemButton.click();
  }
}