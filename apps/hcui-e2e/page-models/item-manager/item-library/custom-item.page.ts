import { browser, by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class CustomItemPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  CatalogNumber = element(by.id('txtCatalogNumber'));
  CatalogNumberDisplayed = element.all(by.css('[data-test-field="catalogNumber"]')).get(0);
  CountBased = element(by.css('[class="ng-option-label"]')).all(by.id('count-based')).get(0);
  CreateAndCommitGraphicalButton = element(by.id('submitQuantityForm-takeoff-add-custom-item-graphical'));
  QuantityIsArrow = element(by.css('[class="ng-arrow"]'));
  CreateButtonOnSlidout = element(by.id('btnCreateNewCustomItem'));
  CreateItemButton = element(by.id('btnCreateCustomItem'));
  DuplicateFolderText = element(by.css('[class="text-danger"]'));
  DuplicateItemListText = element(by.css('[class="text-danger"]'));
  EditPencil = element(by.id('btnEdit'));
  ItemDescriptionDisplayed = element.all(by.css('[data-test-field="description"]')).get(0);
  ItemDescriptionTextbox = element(by.id('txtItemDescription'));
  ItemLibraryBreadcrumb = element.all(by.css('[class="breadcrumb-inactive"]')).get(0);
  ItemTypeDisplayed = element.all(by.css('[data-test-field="itemType"]')).get(0);
  ItemTypeGraphicalTextbox = element(by.id('itemTypeInput'));
  ItemTypeTextbox = element(by.id('txtItemType')).element(by.tagName('input'));
  LaborDisplayed = element.all(by.css('[data-test-field="labor"]')).get(0);
  LaborGraphicalTextbox = element.all(by.css('[data-test-field="labor"]')).get(0);
  LaborTextbox = element(by.id('txtLabor'));
  LengthBased = element(by.id('length-based'));
  LengthBasedGraphical = element.all(by.css('[class="ng-option-label"]')).get(1);
  ManufacturerDisplayed = element.all(by.css('[data-test-field="manufacturer"]')).get(0);
  ManufacturerGraphicalTextbox = element(by.id('manufacturerInput'));
  ManufacturerTextbox = element(by.id('txtManufacturer')).element(by.tagName('input'));
  MaterialDisplayed = element.all(by.css('[data-test-field="material"]')).get(0);
  MaterialTextbox = element(by.id('txtMaterial')).element(by.tagName('input'));
  PriceLaborUnitDisplayed = element.all(by.css('[data-test-field="pricePer"]')).get(0);
  PriceLaborUnitGraphicalTextbox = element
    .all(by.css('[aria-rowindex="1"]'))
    .get(0)
    .element(by.css('[aria-colindex="2"]'));
  PriceLaborUnitGraphicalTextbox2 = element(by.css('[class="dx-texteditor-input"]'));
  PriceLaborUnitTextbox = element(by.id('txtPricePer'));
  PriceDisplayed = element.all(by.css('[data-test-field="price"]')).get(0);
  PriceGraphicalTextbox = element.all(by.css('[data-test-field="price"]')).get(0);
  PriceTextbox = element(by.id('txtPrice'));
  QuantityIsDisplayed = element.all(by.css('[data-test-field="quantityIs"]')).get(0);
  QuantityIsSelectorDropdown = element(by.id('quantity-is')).element(by.css('[class="ng-arrow-wrapper"]'));
  QuantityIsGraphicalSelectorDropdown = element
    .all(by.id('measureTypeSelect'))
    .get(0)
    .element(by.css('[class="ng-arrow-wrapper"]'));
  SaveButton = element(by.id('btnCreateNewCustomItem'));
  SelectRow = element.all(by.css('[class="dx-row dx-data-row dx-column-lines"]'));
  SizeDisplayed = element.all(by.css('[data-test-field="sizeString"]')).get(0);
  SizeOneTextbox = element(by.id('txtSizeOne'));
  SizeThreeTextbox = element(by.id('txtSizeThree'));
  SizeTwoTextbox = element(by.id('txtSizeTwo'));

  public async ClickCreateButtonOnSlidout() {
    await this.EventHandler.Click(this.CreateButtonOnSlidout);
  }

  public async ClickCreateItemButton() {
    await this.EventHandler.Click(this.CreateItemButton);
  }

  public async ClickCreateAndCommitGraphicalButton() {
    await this.EventHandler.Click(this.CreateAndCommitGraphicalButton);
  }

  public async ClickEditPencil() {
    await this.EventHandler.Click(this.EditPencil);
  }

  public async ClickItemLibraryBreadcrumb() {
    await this.EventHandler.Click(this.ItemLibraryBreadcrumb);
  }

  public async ClickQuantityIsSelectorDropdown() {
    await this.EventHandler.Click(this.QuantityIsSelectorDropdown);
  }

  public async ClickQuantityIsGraphicalSelectorDropdown() {
    await this.EventHandler.Click(this.QuantityIsGraphicalSelectorDropdown);
  }

  public async ClickSaveButton() {
    await this.EventHandler.Click(this.SaveButton);
  }

  public async ClickSelectRow(rowNumber) {
    await this.EventHandler.Click(this.SelectRow.get(rowNumber));
  }

  public async EnterValueInItemDescriptionTextbox(value) {
    await this.EventHandler.ClearAndClick(this.ItemDescriptionTextbox);
    await this.EventHandler.SendKeys(value, this.ItemDescriptionTextbox);
  }

  public async EnterValueInItemTypeGraphicalTextbox(value) {
    await this.EventHandler.ClearAndClick(this.ItemTypeGraphicalTextbox);
    await this.EventHandler.SendKeys(value, this.ItemTypeGraphicalTextbox);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async EnterValueInItemTypeTextbox(value) {
    await this.EventHandler.ClearAndClick(this.ItemTypeTextbox);
    await this.EventHandler.SendKeys(value, this.ItemTypeTextbox);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async EnterValueInLaborGraphicalTextbox(value) {
    await browser
      .actions()
      .mouseMove(this.LaborGraphicalTextbox)
      .perform()
      .then(async function (x) {
        await browser.actions().doubleClick(protractor.Button.LEFT).perform();
      })
      .then(async function (y) {
        await browser.actions().sendKeys(value).perform();
      });
  }

  public async EnterValueInLaborTextbox(value) {
    await this.EventHandler.ClearAndClick(this.LaborTextbox);
    await this.EventHandler.SendKeys(value, this.LaborTextbox);
  }

  public async EnterValueInManufacturerGraphicalTextbox(value) {
    await this.EventHandler.SendKeys(value, this.ManufacturerGraphicalTextbox);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async EnterValueInManufacturerTextbox(value) {
    await this.EventHandler.SendKeys(value, this.ManufacturerTextbox);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async EnterValueInMaterialTextbox(value) {
    await this.EventHandler.SendKeys(value, this.MaterialTextbox);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
  }

  public async EnterValueInPriceLaborUnitGraphicalTextbox(value) {
    await browser
      .actions()
      .mouseMove(this.PriceLaborUnitGraphicalTextbox)
      .perform()
      .then(async function () {
        await browser.actions().doubleClick(protractor.Button.LEFT).perform();
      })
      .then(async function () {
        await browser.actions().doubleClick(protractor.Button.LEFT).perform();
      })
      .then(async function () {
        await browser.actions().sendKeys(value).perform();
      });
  }

  public async EnterValueInPriceLaborUnitTextbox(value) {
    await this.EventHandler.SendKeys(protractor.Key.BACK_SPACE, this.PriceLaborUnitTextbox);
    await this.EventHandler.SendKeys(value, this.PriceLaborUnitTextbox);
  }

  public async EnterValueInPriceGraphicalTextbox(value) {
    await browser
      .actions()
      .mouseMove(this.PriceGraphicalTextbox)
      .perform()
      .then(async function (x) {
        await browser.actions().doubleClick(protractor.Button.LEFT).perform();
      })
      .then(async function (y) {
        await browser.actions().sendKeys(value).perform();
      });
  }

  public async EnterValueInPriceTextbox(value) {
    await this.EventHandler.ClearAndClick(this.PriceTextbox);
    await this.EventHandler.SendKeys(value, this.PriceTextbox);
  }

  public async EnterValueInCatalogNumber(value) {
    await this.EventHandler.ClearAndClick(this.CatalogNumber);
    await this.EventHandler.SendKeys(value, this.CatalogNumber);
  }

  public async EnterValueInSizeOneTextbox(value) {
    await this.EventHandler.ClearAndClick(this.SizeOneTextbox);
    await this.EventHandler.SendKeys(value, this.SizeOneTextbox);
  }

  public async EnterValueInSizeThreeTextbox(value) {
    await this.EventHandler.ClearAndClick(this.SizeThreeTextbox);
    await this.EventHandler.SendKeys(value, this.SizeThreeTextbox);
  }

  public async EnterValueInSizeTwoTextbox(value) {
    await this.EventHandler.ClearAndClick(this.SizeTwoTextbox);
    await this.EventHandler.SendKeys(value, this.SizeTwoTextbox);
  }

  public async GetCatalogNumberDisplayedText() {
    return await this.EventHandler.GetElementText(this.CatalogNumberDisplayed);
  }

  public async GetDuplicateFolderText() {
    return await this.EventHandler.GetElementText(this.DuplicateFolderText);
  }

  public async GetDuplicateItemListText() {
    return await this.EventHandler.GetElementText(this.DuplicateItemListText);
  }

  public async GetItemDescriptionDisplayedText() {
    return await this.EventHandler.GetElementText(this.ItemDescriptionDisplayed);
  }

  public async GetItemTypeDisplayedText() {
    return await this.EventHandler.GetElementText(this.ItemTypeDisplayed);
  }

  public async GetLaborDisplayedText() {
    return await this.EventHandler.GetElementText(this.LaborDisplayed);
  }

  public async GetManufacturerDisplayedText() {
    return await this.EventHandler.GetElementText(this.ManufacturerDisplayed);
  }

  public async GetMaterialDisplayedText() {
    return await this.EventHandler.GetElementText(this.MaterialDisplayed);
  }

  public async GetPriceDisplayedText() {
    return await this.EventHandler.GetElementText(this.PriceDisplayed);
  }

  public async GetPriceLaborUnitDisplayedText() {
    return await this.EventHandler.GetElementText(this.PriceLaborUnitDisplayed);
  }

  public async GetQuantityIsDisplayedText() {
    return await this.EventHandler.GetElementText(this.QuantityIsDisplayed);
  }

  public async GetSizeDisplayedText() {
    return await this.EventHandler.GetElementText(this.SizeDisplayed);
  }

  public async SelectCountBased() {
    await this.EventHandler.Click(this.CountBased);
  }

  public async SelectLengthBased() {
    await this.EventHandler.Click(this.LengthBased);
  }

  public async SelectLengthBasedGraphical() {
    await this.EventHandler.Click(this.LengthBasedGraphical);
  }
} // end CustomItemPage
