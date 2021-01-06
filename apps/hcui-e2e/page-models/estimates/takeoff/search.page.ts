import { by, element } from 'protractor/built';
import { protractor } from 'protractor/built/ptor';
import { EventHandler } from '../../../common/handlers/event-handler';
import * as SanitaryVentResources from '../../../common/resources/estimates/estimate-setup/systems/sanitary-vent.resources.json';
import { GraphicalTakeoffPage } from './graphical-takeoff.page';

export class SearchPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ActiveBreadcrumb = element(by.css('[class="breadcrumb-active"]'));
  AllInactiveBreadcrumbs = element.all(by.css('[class="breadcrumb-inactive"]'));
  AllItemLibraryCategoryChildSubFolders = element.all(by.css('[class="category-child"]'));
  AllItemLibraryToggleArrowChevrons = element.all(by.id('category-search-view'));
  ContentSourcesDropdownArrow = element(by.id('content-sources'));
  FirstItemReturnedFromSearch = element.all(by.css('[data-test-row="0"]')).get(0);
  ItemDescription = element(by.css('[data-test-field="description"]'));
  ItemLibraryContent = element.all(by.css('[class="ng-option-label"]')).get(1);  
  SearchButton = element(by.id('btnSearch'));
  TakeoffItemButton = element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));

  public async ReturnNameOfAnyActiveBreadcrumb() {
    return await this.EventHandler.GetElementText(this.ActiveBreadcrumb);
  }

  public async ReturnNameOfAnyInactiveBreadcrumb(inactiveBreadcrumbName) {
    const countOfAllInactiveBreadcrumbsFound = await this.EventHandler.CountOfElements(this.AllInactiveBreadcrumbs);    
    for (let i = 0; i < countOfAllInactiveBreadcrumbsFound; i++) {
      const inactiveBreadcrumbFound = await this.EventHandler.GetElementText(this.AllInactiveBreadcrumbs, i);
      if (inactiveBreadcrumbFound === inactiveBreadcrumbName) {
        return await this.EventHandler.GetElementText(this.AllInactiveBreadcrumbs.get(i));
      }
    }
  }

  public async ReturnItemDescription() {
    return await this.EventHandler.GetElementText(this.ItemDescription);
  }

  public async ClickAllItemLibraryCategoryChildSubFoldersByName(categoryChildSubFoldersName) {
    const countOfAllCategoryChildSubFolderNamesFound = await this.EventHandler.CountOfElements(this.AllItemLibraryCategoryChildSubFolders);    
    for (let i = 0; i < countOfAllCategoryChildSubFolderNamesFound; i++) {
      const categoryChildSubFolderNameFound = await this.EventHandler.GetElementText(this.AllItemLibraryCategoryChildSubFolders, i);
      if (categoryChildSubFolderNameFound === categoryChildSubFoldersName) {
        await this.EventHandler.Click(this.AllItemLibraryCategoryChildSubFolders.get(i));
        break;
      }
    }    
  }

  public async ClickAllItemLibraryToggleArrowChevronsByName(ToggleArrowChevronName) {
    const countOfAllToggleArrowChevronsFound = await this.EventHandler.CountOfElements(this.AllItemLibraryToggleArrowChevrons);
    for (let i = 0; i < countOfAllToggleArrowChevronsFound; i++) {
      const toggleArrowChevronFound = await this.EventHandler.GetElementText(this.AllItemLibraryToggleArrowChevrons, i);
      if (toggleArrowChevronFound === ToggleArrowChevronName) {
        await this.EventHandler.Click(this.AllItemLibraryToggleArrowChevrons.get(i));
        break;
      }
    }    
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
  
} // end SearchPage
