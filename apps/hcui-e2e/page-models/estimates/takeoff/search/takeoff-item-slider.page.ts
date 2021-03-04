import { browser, by, element } from 'protractor';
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

  priceGrid = element(by.id('takeoffPricingGrid'))
  laborGrid = element(by.id('takeoffLaborGrid'))
  takeoffItemSldier = element(by.id('sidePanel'));
  cancelTakeoffItemButton = element(by.id('cancelQuantityForm'));
  commitTakeoffItemButton = element(by.id('submitQuantityForm'));
  
  public async clickCancelButton() {
    await this.EventHandler.Click(this.cancelTakeoffItemButton);
  }

  public async clickCommitButton(){
    await this.EventHandler.Click(this.commitTakeoffItemButton);
  }

  public async cancelTakeoffItemSlider() {
    await this.clickCancelButton();
    await this.EventHandler.IsElementPresent(this.cancelTakeoffItemButton);
  }

  public async commitTakeoffItemSlider(){
    await this.clickCommitButton();
    await this.EventHandler.IsElementPresent(this.commitTakeoffItemButton);
  }
}
