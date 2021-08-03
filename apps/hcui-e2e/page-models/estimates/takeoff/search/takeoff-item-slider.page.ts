import { browser, by, element, protractor } from "protractor";
import { EventHandler } from '../../../../common/handlers/event-handler';
import { BrowserWaitHelper } from "../../../../common/helpers/common/browser-wait.helper";
import { CommonGridsPage } from '../../../common/common-grids.page';
import {
  PriceGridCommonColumns,
  PriceGridSwissColumns,
  PriceGridUKColumns,
  PriceGridUSElectricalColumns,
  PriceGridUSMechanicalColumns,
  LaborGridCommonColumns,
  LaborGridSwissColumns,
  LaborhGridUKColumns,
  LaborGridUSElectricalColumns,
  LaborGridUSMechanicalColumns
} from './takeoff-item-slider-grid.columns';

export class TakeoffItemSliderGrids extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns);
  }
}

export class TakeoffItemSliderPage {
  get gridPrice(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffPricingGrid', PriceGridCommonColumns);
  }

  get gridSwissPrice(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffPricingGrid', PriceGridSwissColumns);
  }

  get gridUKPrice(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffPricingGrid', PriceGridUKColumns);
  }

  get gridUSElectricalPrice(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffPricingGrid', PriceGridUSElectricalColumns);
  }

  get gridUSMechanicalPrice(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffPricingGrid', PriceGridUSMechanicalColumns);
  }

  get gridLabor(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffLaborGrid', LaborGridCommonColumns);
  }

  get gridSwissLabor(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffLaborGrid', LaborGridSwissColumns);
  }

  get gridUKLabor(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffLaborGrid', LaborhGridUKColumns);
  }

  get gridUSElectricalLabor(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffLaborGrid', LaborGridUSElectricalColumns);
  }

  get gridUSMechanicalLabor(): TakeoffItemSliderGrids {
    return new TakeoffItemSliderGrids('takeoffLaborGrid', LaborGridUSMechanicalColumns);
  }

  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  PriceGrid = element(by.id('takeoffPricingGrid'))
  LaborGrid = element(by.id('takeoffLaborGrid'))
  TakeoffItemSldier = element(by.id('sidePanel'));
  size = element(by.id('sizeSelect'));
  workBreakdown = element(by.id('workBreakdownSelection'));
  workBreakdownInputBox = this.workBreakdown.element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
  CancelTakeoffItemButton = this.TakeoffItemSldier.element(by.id('cancelButton'));
  //CommitTakeoffItemButton = this.TakeoffItemSldier.element(by.id('submitButton'));
  CommitTakeoffItemButton = element(by.id('submitButton'));
  QuanityInputBox = element(by.id('quantityInput-takeoff-add-item')).element(by.css('[class="dx-texteditor-input"]'));

  
  public async ClickCancelButton() {
    await this.EventHandler.Click(this.CancelTakeoffItemButton);
  }

  public async ClickCommitButton(){
    await this.EventHandler.Click(this.CommitTakeoffItemButton);
  }

  public async CheckThatCancelButtonIsNotDisplayed() {
    await this.ClickCancelButton();
    await this.EventHandler.IsElementPresent(this.CancelTakeoffItemButton);
  }

  public async CheckThatCommitButtonIsNotDisplayed(){
    await this.ClickCommitButton();
    await this.EventHandler.IsElementPresent(this.CommitTakeoffItemButton);
  }

  public async EnterQuantity(quantity: string): Promise<void> {
    await this.EventHandler.sendKeys(quantity, this.QuanityInputBox);
  }

  async enterWorkBreakdown(workBreakdown: string): Promise<void> {
    await new EventHandler().Click(this.workBreakdownInputBox);
    await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.workBreakdownInputBox, 10000);
    await new EventHandler().sendKeys(workBreakdown+protractor.Key.ENTER,this.workBreakdownInputBox);
}
}
