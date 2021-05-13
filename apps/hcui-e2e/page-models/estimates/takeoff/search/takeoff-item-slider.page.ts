import { by, element } from 'protractor';
import { EventHandler } from '../../../../common/handlers/event-handler';
import { CommonGridsPage } from '../../../common/common-grids.page';
import {
  PriceGridCommonColumns,
  PriceGridSwissColumns,
  PriceGridUKColumns,
  PriceGridUSElectricalColumns,
  LaborGridCommonColumns,
  LaborGridSwissColumns,
  LaborhGridUKColumns,
  LaborGridUSElectricalColumns,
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

  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  PriceGrid = element(by.id('takeoffPricingGrid'))
  LaborGrid = element(by.id('takeoffLaborGrid'))
  TakeoffItemSldier = element(by.id('sidePanel'));
  CancelTakeoffItemButton = element(by.id('cancelQuantityForm-takeoff-add-item'));
  CommitTakeoffItemButton = element(by.id('submitQuantityForm-takeoff-add-item'));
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
}
