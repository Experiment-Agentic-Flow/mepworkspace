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

  ContentSourcesDropdownArrow = element(by.id('content-sources'));
  // FirstItemReturnedFromSearch = element.all(by.css('[data-test-field="longDescription"]')).get(0);
  // FirstItemReturnedFromSearch = element.all(by.css('[data-test-field="description"]')).get(0);
  FirstItemReturnedFromSearch = element.all(by.css('[data-test-row="0"]')).get(0);
  
  ItemLibraryContent = element.all(by.css('[class="ng-option-label"]')).get(1);
  SearchButton = element(by.id('btnSearch'));
  TakeoffItemButton = element(by.id('add-search-item'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));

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
