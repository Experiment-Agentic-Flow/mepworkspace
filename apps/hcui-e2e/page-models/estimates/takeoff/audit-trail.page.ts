import { by, element } from 'protractor/built';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export class AuditTrailPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  BusySpinnerInSearch = element(by.css('[class="dx-loadindicator-content"]'));
  CatalogNumber = element.all(by.css('[data-test-field="catalogNumber"]'));
  Drawing = element.all(by.css('[data-test-field="drawingName"]'));
  DiscountMultiplier = element.all(by.css('[data-test-field="discountMultiplier"]'));
  ItemDescription = element.all(by.css('[data-test-field="itemDescription"]'));
  LaborHrs = element.all(by.css('[data-test-field="labor"]'));
  NetPrice = element.all(by.css('[data-test-field="netPrice"]'));
  Price = element.all(by.css('[data-test-field="unitPrice"]'));
  PriceLaborUnit = element.all(by.css('[data-test-field="priceLaborUnit"]'));
  Quantity = element.all(by.css('[data-test-field="quantity"]'));
  Size = element.all(by.css('[data-test-field="sizeString"]'));
  Source = element.all(by.css('[data-test-field="catalog"]'));
  TotalLaborHrs = element.all(by.css('[data-test-field="laborTotal"]'));
  TotalPrice = element.all(by.css('[data-test-field="priceTotal"]'));
  WorkBreakdown = element.all(by.css('[data-test-field="workBreakdown1"]'));

  public async ReturnCatalogNumberText(index) {
    return await this.EventHandler.GetElementText(this.CatalogNumber, index);
  }

  public async ReturnDiscountMultiplierText(index) {
    return await this.EventHandler.GetElementText(this.DiscountMultiplier, index);
  }
  public async ReturnDrawingText(index) {
    return await this.EventHandler.GetElementText(this.Drawing, index);
  }

  public async ReturnItemDescriptionText(index) {
    return await this.EventHandler.GetElementText(this.ItemDescription, index);
  }

  public async ReturnLaborHrsText(index) {
    return await this.EventHandler.GetElementText(this.LaborHrs, index);
  }

  public async ReturnNetPriceText(index) {
    return await this.EventHandler.GetElementText(this.NetPrice, index);
  }

  public async ReturnPriceText(index) {
    return await this.EventHandler.GetElementText(this.Price, index);
  }

  public async ReturnPriceLaborUnitText(index) {
    return await this.EventHandler.GetElementText(this.PriceLaborUnit, index);
  }

  public async ReturnQuantityText(index) {
    return await this.EventHandler.GetElementText(this.Quantity, index);
  }

  public async ReturnSizeText(index) {
    return await this.EventHandler.GetElementText(this.Size, index);
  }

  public async ReturnSourceText(index) {
    return await this.EventHandler.GetElementText(this.Source, index);
  }

  public async ReturnTotalLaborHrsText(index) {
    return await this.EventHandler.GetElementText(this.TotalLaborHrs, index);
  }

  public async ReturnTotalPriceText(index) {
    return await this.EventHandler.GetElementText(this.TotalPrice, index);
  }

  public async ReturnWorkBreakdownText(index) {
    return await this.EventHandler.GetElementText(this.WorkBreakdown, index);
  }

  public async WaitForBusySpinnerInSearchToDisappear(timeout) {
    await new BrowserWaitHelper().BrowserWaitUntilInvisibilityOf(this.BusySpinnerInSearch, timeout);
  }
} // end AuditTrailPage
