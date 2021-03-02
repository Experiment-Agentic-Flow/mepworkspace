import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { CommonGridsPage } from '../../common/common-grids.page';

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

export class SearchPage {

  get grid(): ContentSearchResultsGrid {
    let contentSearchResultsGrid;
    switch(browser.params.login.region){
      case 'CH':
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
  
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ActiveBreadcrumb = element(by.css('[class="breadcrumb-active"]'));
  AllInactiveBreadcrumbs = element.all(by.css('[class="breadcrumb-inactive"]'));
  AllItemLibraryCategoryChildSubFolders = element.all(by.css('[class="category-child"]'));
  AllItemLibraryToggleArrowChevrons = element.all(by.id('category-search-view'));
  BeginYourSearchMessage = element(by.id('beginYourSearchMessage'));
  BeginYourSearchTitle = element(by.id('title'));
  CategoryFilterText = element(by.id('categoryFilters'));
  ContentSourcesDropdownArrow = element(by.id('content-sources'));
  FirstItemReturnedFromSearch = element.all(by.css('[data-test-row="0"]')).get(0);
  ItemDescription = element(by.css('[data-test-field="description"]'));
  ItemLibraryContent = element.all(by.css('[class="ng-option-label"]')).get(1);
  SearchButton = element(by.id('btnSearch'));
  TakeoffItemButton = element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));
  NoResultText = element(by.css('span.dx-datagrid-nodata'));
  ClearButton = element(by.id('btnClear'));
  BeginYourSearch = element(by.id('beginYourSearch'));
  CancelTakeoffItemForm = element(by.id('cancelQuantityForm'));

  public async ClickAllItemLibraryCategoryChildSubFoldersByName(categoryChildSubFoldersName) {
    await this.EventHandler.LoopThroughElements(
      this.AllItemLibraryCategoryChildSubFolders,
      categoryChildSubFoldersName
    );
  }

  public async ClickAllItemLibraryToggleArrowChevronsByName(ToggleArrowChevronName) {
    await this.EventHandler.LoopThroughElements(this.AllItemLibraryToggleArrowChevrons, ToggleArrowChevronName);
  }

  public async ClickContentSourcesDropdownArrow() {
    await this.EventHandler.Click(this.ContentSourcesDropdownArrow);
  }

  public async ClickFirstItemReturnedFromSearch() {
    await this.EventHandler.Click(this.FirstItemReturnedFromSearch);
  }

  public async ClickItemLibraryContent() {
    await this.EventHandler.Click(this.ItemLibraryContent);
  }

  public async ClickSearchButton() {
    await this.EventHandler.Click(this.SearchButton);
  }

  public async ClickTakeoffItemButton() {
    await this.EventHandler.Click(this.TakeoffItemButton);
  }

  public async EnterValueInTypeHereToSearchTextbox(value) {
    await this.EventHandler.SendKeys(value, this.TypeHereToSearchTextbox);
  }

  public async ReturnBeginSearchTitle() {
    return await this.EventHandler.GetElementText(this.BeginYourSearchTitle);
  }

  public async ReturnBeginYourSearchMessage() {
    return await this.EventHandler.GetElementText(this.BeginYourSearchMessage);
  }

  public async ReturnCategoryFilterText() {
    return await this.EventHandler.GetElementText(this.CategoryFilterText);
  }

  public async ReturnItemDescription() {
    return await this.EventHandler.GetElementText(this.ItemDescription);
  }

  public async ReturnNameOfAnyActiveBreadcrumb() {
    return await this.EventHandler.GetElementText(this.ActiveBreadcrumb);
  }
  
  public async ReturnNameOfAnyInactiveBreadcrumb(inactiveBreadcrumbName) {
    return await this.EventHandler.LoopThroughElements(this.AllInactiveBreadcrumbs, inactiveBreadcrumbName, 'getText');
  }

  public async ReturnNoResultsText() {
    return await this.EventHandler.GetElementText(this.NoResultText);
  }

  public async ClickClearButton() {
    await this.EventHandler.Click(this.ClearButton);
  }

  public async ClickOnSearch() {
    await this.EventHandler.Click(this.TypeHereToSearchTextbox);
  }

  public async  HasPageLoaded() {
    await this.EventHandler.IsElementPresent(this.BeginYourSearch);
  }

  public async CancelTakeoffItem() {
    await this.EventHandler.Click(this.CancelTakeoffItemForm);
  }

} // end SearchPage
