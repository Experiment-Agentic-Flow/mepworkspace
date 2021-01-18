import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class SearchPage {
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
} // end SearchPage
