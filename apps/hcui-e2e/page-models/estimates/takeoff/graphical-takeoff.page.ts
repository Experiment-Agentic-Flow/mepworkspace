import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';

export class GraphicalTakeoffPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  ChooseAScaleDropdown = element.all(by.css('[aria-label="Select"]')).get(1);
  DoneButton = element(by.css('[class="btn btn-warning btn-that-floats"]'));
  ItemToSelectInScaleDropdown = element.all(by.css('[class="dx-item dx-list-item"]'));
  ItemInSelectItemDropdown = element.all(by.css('[class="dx-item dx-list-item"]'));
  ItemInItemDropdown = element.all(by.css('.ng-option-child'));
  SetScaleButton = element(by.id('btnSetScale2'));
  SizeInSizeDropdown = element.all(by.css('[class="ng-option-label"]'));
  StartTakeoffButton = element(by.id('btnAddNewTakeoff'));
  QuantityField = element(by.css('[class="quantity-label"]'));

  public async ClickChooseAScaleDropdown() {
    await this.EventHandler.Click(this.ChooseAScaleDropdown);
  }

  public async ClickDoneButton() {
    await this.EventHandler.Click(this.DoneButton);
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

  public async ClickItemInSelectItemDropdown(item) {
    const countOfAllItemsFound = await this.EventHandler.CountOfElements(this.ItemInSelectItemDropdown);
    await browser.sleep(1000);
    for (let i = 0; i < countOfAllItemsFound; i++) {
      const itemFound = await this.EventHandler.GetElementText(this.ItemInSelectItemDropdown, i);
      if (itemFound === item) {
        await this.EventHandler.Click(this.ItemInSelectItemDropdown, i);
        break;
      }
    }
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

  public async GetQuantityField() {
    return this.EventHandler.GetElementText(this.QuantityField);
  }
} // end GraphicalTakeoffPage
