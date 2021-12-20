import { browser, protractor, by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class FavoritesListPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AllFavoriteLists = element.all(by.css('[data-test-field="name"]'));
  CatalogNumberDisplayed = element.all(by.css('[data-test-field="catalogNumber"]')).get(0);
  ContentLanguageDropdown = element(by.id('favouriteContentLanguageSelect'));
  CreateButton = element(by.id('modalSubmit'));
  CreateListButton = element(by.id('createButton'));
  DataTestFieldName = element.all(by.css('[data-test-field="name"]'));
  DeleteButtonPopup = element(by.id('modalSubmit'));
  ElectricalIndustry = element.all(by.css('[class="ng-option-label"]')).get(1);
  FavoritesListsLink = element(by.id('Favorites Lists'));
  FavoritesListNameTextbox = element(by.id('favouriteNameInput'));
  FavoritesTakeoffButton = element(by.id('favoritesTakeoffContainer')).element(by.id('add-search-item'));
  FrenchLanguage = element.all(by.css('[class="ng-option-label"]')).get(0);
  GermanLanguage = element.all(by.css('[class="ng-option-label"]')).get(1);
  IndustryDropdown = element(by.id('favouriteIndustrySelect'));
  ItemDescriptionDisplayed = element.all(by.css('[data-test-field="description"]')).get(0);
  ItemSourceDisplayed = element.all(by.css('[data-test-field="source"]')).get(0);
  ItemTypeDisplayed = element.all(by.css('[data-test-field="itemType"]')).get(0);
  ManufacturerDisplayed = element.all(by.css('[data-test-field="manufacturer"]')).get(0);
  MechanicalIndustry = element.all(by.css('[class="ng-option-label"]')).get(0);
  SearchIcon = element(by.id('btnSearch'));
  SizeDisplayed = element.all(by.css('[data-test-field="size"]')).get(0);
  TrashCanIcon = element(by.css('[class="t-input-icon t-input-icon-new ticons ticons-trash_outline action-icon icon-small"]'));
  TypeHereToSearchTextbox = element(by.id('contentSearchInput'));
  XButton = element(by.id('closePanel'));

  public async ClickAddItemsButton() {
    await this.EventHandler.Click(this.CreateListButton);
  }

  public async ClickCatalogNumberDisplayed() {
    await this.EventHandler.Click(this.CatalogNumberDisplayed);
  }

  public async ClickContentLanguageDropdown() {
    await this.EventHandler.Click(this.ContentLanguageDropdown);
  }

  public async ClickCreateButton() {
    await this.EventHandler.Click(this.CreateButton);
  }

  public async ClickCreateListButton() {
    await this.EventHandler.Click(this.CreateListButton);
  }

  public async ClickDataTestFieldName(index) {    
    await this.EventHandler.Click(this.DataTestFieldName, index);
    await this.EventHandler.sendKeys(protractor.Key.ARROW_DOWN);
  }

  public async ClickDeleteButtonPopup() {
    await browser.sleep(500);
    await this.EventHandler.Click(this.DeleteButtonPopup);
    await browser.sleep(500);
  }

  public async ClickElectricalIndustry() {
    await this.EventHandler.Click(this.ElectricalIndustry);
  }

  public async ClickFavoritesListsLink() {
    await this.EventHandler.Click(this.FavoritesListsLink);
  }

  public async ClickFavoritesTakeoffButton() {
    await this.EventHandler.Click(this.FavoritesTakeoffButton);
  }

  public async ClickFrenchLanguage() {
    await this.EventHandler.Click(this.FrenchLanguage);
  }

  public async ClickGermanLanguage() {
    await this.EventHandler.Click(this.GermanLanguage);
  }

  public async ClickIndustryDropdown() {
    await this.EventHandler.Click(this.IndustryDropdown);
  }

  public async ClickMechanicalIndustry() {
    await this.EventHandler.Click(this.MechanicalIndustry);
  }

  public async ClickSearchIcon() {
    await this.EventHandler.Click(this.SearchIcon);
  }

  public async ClickTrashCanIcon() {
    await this.EventHandler.Click(this.TrashCanIcon);
  }

  public async ClickXButton() {
    await this.EventHandler.Click(this.XButton);
  }

  public async DoubleClickDataTestFieldName(index) {
    await this.EventHandler.DoubleClick(this.DataTestFieldName.get(index));
  }

  public async EnterNameInFavoritesListNameTextbox(name) {
    await this.EventHandler.SendKeys(name, this.FavoritesListNameTextbox);
  }

  public async EnterValueInTypeHereToSearchTextbox(value) {
    await this.EventHandler.sendKeys(value, this.TypeHereToSearchTextbox);
  }

  public async GetCatalogNumberDisplayedText() {
    return await this.EventHandler.GetElementText(this.CatalogNumberDisplayed);
  }

  public async GetItemDescriptionDisplayedText() {
    return await this.EventHandler.GetElementText(this.ItemDescriptionDisplayed);
  }

  public async GetItemSourceDisplayedText() {
    return await this.EventHandler.GetElementText(this.ItemSourceDisplayed);
  }

  public async GetItemTypeDisplayedText() {
    return await this.EventHandler.GetElementText(this.ItemTypeDisplayed);
  }

  public async GetManufacturerDisplayedText() {
    return await this.EventHandler.GetElementText(this.ManufacturerDisplayed);
  }

  public async GetSizeDisplayedText() {
    return await this.EventHandler.GetElementText(this.SizeDisplayed);
  }

  public async IsDeleteButtonPopupVisible() {
    return await this.EventHandler.isElementDisplayed(this.DeleteButtonPopup);
  }

  public async IsTrashCanIconVisible() {
    return await this.EventHandler.isElementDisplayed(this.TrashCanIcon);
  }

  public async ReturnCountOfAllFavoriteListsDisplayed() {
    return await this.EventHandler.CountOfElements(this.AllFavoriteLists);
  }
} // end FavoritesListPage
