import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export class GraphicalTakeoffPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  BusySpinnerInSearch = element(
    by.css(
      '[style = "max-height: 48px; max-width: 48px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;"]'
    )
  );
  ChooseAScaleDropdown = element(by.id('btnScaleSelector'));
  DoneButton = element(by.css('[class="btn btn-warning btn-that-floats"]'));
  ItemDescriptionReturned = element.all(by.css('[data-test-field="longDescription"]'));
  ItemToSelectInScaleDropdown = element.all(by.css('[class="dx-item dx-list-item"]'));
  ItemInSelectItemDropdown = element.all(by.css('[class="dx-item dx-list-item"]'));
  ItemInItemDropdown = element.all(by.css('.ng-option-child'));
  ManufacturerFilterIcon = element.all(by.css('[class="dx-header-filter dx-header-filter-empty"]')).get(3);
  ManufacturerFilteredNames = element.all(by.css('[class="dx-item-content dx-list-item-content"]'));
  ManufacturerReturned = element.all(by.css('[aria-colindex="5"]'));
  QuantityField = element(by.css('[class="quantity-label"]'));
  SearchAndCreateItemLink = element(by.id('createNewItemDivNewTakeoff'));
  SearchButton = element(by.id('btnSearch'));
  SearchTrimbleDatabaseTextbox = element(by.id('contentSearchInput'));
  SetScaleButton = element(by.id('btnSetScale2'));
  SizeInSizeDropdown = element.all(by.css('[class="ng-option-label"]'));
  StartTakeoffButton = element(by.id('btnAddNewTakeoff'));
  UseSelectedItemButton = element(by.css('[aria-label="Use selected item"]'));
  TakeoffItemButton = element(by.id('add-search-item'));

  public async ClickChooseAScaleDropdown() {
    await this.EventHandler.Click(this.ChooseAScaleDropdown);
  }

  public async ClickDoneButton() {
    await this.EventHandler.Click(this.DoneButton);
  }

  public async ClickItemDescriptionReturned(item) {
    const countOfAllItemsFound = await this.EventHandler.CountOfElements(this.ItemDescriptionReturned);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllItemsFound; i++) {
      const itemFound = await this.EventHandler.GetElementText(this.ItemDescriptionReturned, i);
      if (itemFound === item) {
        await this.EventHandler.Click(this.ItemDescriptionReturned, i);
        break;
      }
    }
  }

  public async ClickItemInItemDropdown(item) {
    const countOfAllItemsFound = await this.EventHandler.CountOfElements(this.ItemInItemDropdown);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllItemsFound; i++) {
      const itemFound = await this.EventHandler.GetElementText(this.ItemInItemDropdown, i);
      if (itemFound === item) {
        await this.EventHandler.Click(this.ItemInItemDropdown, i);
        break;
      }
    }
  }

  public async ClickItemInSelectItemDropdown(item) {
    const countOfAllItemsFound = await this.EventHandler.CountOfElements(this.ItemInSelectItemDropdown);
    await browser.sleep(2000);
    for (let i = 0; i < countOfAllItemsFound; i++) {
      const itemFound = await this.ItemInSelectItemDropdown.get(i).element(by.css('[class="d-inline-block"]'));
      const attr = await this.ItemInSelectItemDropdown.get(i)
        .element(by.css('[class="d-inline-block"]'))
        .getAttribute('title');
      await browser.controlFlow().execute(function() {
        browser.executeScript('arguments[0].scrollIntoView(true)', itemFound);
      });
      if (attr === item) {
        await this.EventHandler.Click(itemFound);
        break;
      }
    }
  }

  public async ClickItemToSelectInScaleDropdown(scaleToSelect) {
    const countOfAllScalesFound = await this.EventHandler.CountOfElements(this.ItemToSelectInScaleDropdown);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllScalesFound; i++) {
      const scaleFound = await this.EventHandler.GetElementText(this.ItemToSelectInScaleDropdown, i);
      if (scaleFound === scaleToSelect) {
        await this.EventHandler.Click(this.ItemToSelectInScaleDropdown, i);
        break;
      }
    }
  }

  public async ClickManufacturerFilterIcon() {
    await browser
      .actions()
      .mouseMove(this.ManufacturerReturned.get(0))
      .perform();

    await this.EventHandler.Click(this.ManufacturerFilterIcon);
  }

  public async ClickPageNumber(pageNumber) {
    if (pageNumber === '-1') {
      return;
    }
    await browser.sleep(2000);
    const PageNumber = element(by.css('[aria-label="Page ' + pageNumber + '"]'));
    const num = pageNumber as number;
    if (num > 5) {
      for (let index = 5; index < num; index++) {
        await browser.sleep(1000);
        const PageNumber2 = element(by.css('[aria-label="Page ' + index + '"]'));
        await this.EventHandler.Click(PageNumber2);
      }
    }
    await browser.sleep(1000);
    await this.EventHandler.Click(PageNumber);
  }

  public async ClickSearchAndCreateItemLink() {
    await this.EventHandler.Click(this.SearchAndCreateItemLink);
  }

  public async ClickSearchButton() {
    await this.EventHandler.Click(this.SearchButton);
  }

  public async ClickSetScaleButton() {
    await this.EventHandler.Click(this.SetScaleButton);
  }

  public async ClickSizeInSizeDropdown(size) {
    const countOfAllSizesFound = await this.EventHandler.CountOfElements(this.SizeInSizeDropdown);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllSizesFound; i++) {
      const sizeFound = await this.EventHandler.GetElementText(this.SizeInSizeDropdown, i);
      if (sizeFound === size) {
        await this.EventHandler.Click(this.SizeInSizeDropdown, i);
        break;
      }
    }
  }

  public async ClickStartTakeoffButton() {
    await this.EventHandler.Click(this.StartTakeoffButton);
  }

  public async ClickUseSelectedItemButton() {
    await this.EventHandler.Click(this.UseSelectedItemButton);
  }

  public async ClickTakeoffItemButton() {
    await this.EventHandler.Click(this.TakeoffItemButton);
  }

  public async EnterValueInSearchTrimbleDatabaseTextbox(value) {
    await this.EventHandler.SendKeys(value, this.SearchTrimbleDatabaseTextbox);
  }

  public async GetQuantityField() {
    return this.EventHandler.GetElementText(this.QuantityField);
  }

  public async ReturnManufacturerFilteredNames() {
    return this.EventHandler.GetElementText(this.ManufacturerFilteredNames, '0');
  }

  public async ReturnManufacturerReturnedValue() {
    return await this.EventHandler.GetElementText(this.ManufacturerReturned, '1');
  }

  public async WaitForBusySpinnerInSearchToDisappear(timeout) {
    await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.BusySpinnerInSearch, timeout);
  }
} // end GraphicalTakeoffPage
