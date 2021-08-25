import { browser, by, element, ElementFinder } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';
import { EventHandler } from '../../../common/handlers/event-handler';
import { CommonGridsPage } from '../../common/common-grids.page';
import { SearchGridCommonColumns, SearchGridSwissColumns, SearchGridUKColumns, SearchGridUSElectricalColumns } from './search-grid.columns';
export class SearchGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns)
  }
}
export class SearchPage {
  get grid(): SearchGrid {
    return new SearchGrid('contentSearchResultsGrid', SearchGridCommonColumns);
  }

  get gridSwiss(): SearchGrid {
    return new SearchGrid('contentSearchResultsGrid', SearchGridSwissColumns);
  }

  get gridUK(): SearchGrid {
    return new SearchGrid('contentSearchResultsGrid', SearchGridUKColumns);
  }

  get gridUSElectrical(): SearchGrid {
    return new SearchGrid('contentSearchResultsGrid', SearchGridUSElectricalColumns);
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
  BeginYourSearchTitle = element.all(by.id('title')).get(1);
  CategoryFilterText = element(by.id('categoryFilters'));
  ContentSourcesDropdownArrow = element(by.id('content-sources'));
  FirstItemReturnedFromSearch = element.all(by.css('[data-test-row="0"]')).get(0);
  ItemDescription = element(by.css('[data-test-field="description"]'));
  ItemLibraryContent = element.all(by.css('[class="ng-option-label"]')).get(1);
  ItemLibraryContentThird = element.all(by.css('[class="ng-option-label"]')).get(2);
  SearchButton = element(by.id('btnSearch'));
  TakeoffItemButton = element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));
  searchButton = element(by.id('estimateTakeoffSearch'));
  beginYourSearchContainer = element(by.id('beginYourSearchContainer'));
  getContentSourceFromDropDownList(contentSource: string): ElementFinder { return element(by.tagName('ng-dropdown-panel')).element(by.cssContainingText('span.ng-option-label', '' + contentSource)) }
  NoResultText = element(by.css('span.dx-datagrid-nodata'));
  ClearButton = element(by.id('btnClear'));
  BeginYourSearch = element(by.id('beginYourSearch'));
  SearchGrid = element(by.id('contentSearchResultsGrid'));
  BusyIndicator = browser.element(by.css('#searchSpinner [data-test="mep-busy-spinner"]'));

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

  public async ClickItemLibraryContentThird() {
    await this.EventHandler.Click(this.ItemLibraryContentThird);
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

  public async clickContentSourcesDropdownArrow() {
    await this.EventHandler.Click(this.ContentSourcesDropdownArrow);
  }

  public async clickSearchButton() {
    await this.EventHandler.Click(this.searchButton);
  }

  public async selectContentSource(contentSource: string): Promise<void> {
    await this.clickContentSourcesDropdownArrow();
    await this.EventHandler.Click(this.getContentSourceFromDropDownList(contentSource));
  }

  public async enterSearchText(searchText: string) {
    await this.EventHandler.sendKeys(searchText + protractor.Key.ENTER, this.TypeHereToSearchTextbox);
    await browser.sleep(2500);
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

  public async EnterSearchText(searchString: string) {
    await this.ClickOnSearch();
    await this.EnterValueInTypeHereToSearchTextbox(searchString);
  }

  public async GetSearchInputText(): Promise<string> {
    return await this.TypeHereToSearchTextbox.getAttribute('value');
  }

  public async HasPageLoaded() {
    await this.EventHandler.IsElementPresent(this.BeginYourSearch);
  }

  async selectassmbly(rowNumber: number): Promise<void> {
    await new SearchPage().grid.selectRow(rowNumber);
  }
} // end SearchPage
