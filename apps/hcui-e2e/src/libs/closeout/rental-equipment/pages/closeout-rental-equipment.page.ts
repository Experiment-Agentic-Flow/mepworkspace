import { browser, by } from 'protractor/built';
import { formatNumber } from '@angular/common';
import { CommonGridsPage } from '../../../common/pages/common-grids.page';

export class GridColumns {
  static Description = "equipment";
  static Quantity = "quantity";
  static Duration = "rentalLength";
  static RateType = "rateType";
  static RentalRate = "rentalRate";
  static SubTotal = "initialTotal";
  static Markup = "markup";
  static Total = "adjustedTotal";
}
export enum UKGridColumns {
  Description = "equipment",
  Quantity = "quantity",
  Duration = "rentalLength",
  RateType = "rateType",
  RentalRate = "rentalRate",
  SubTotal = "initialTotal",
  Markup = "markup",
  Total = "adjustedTotal",
}
export enum USGridColumns {
  Description = "equipment",
  Quantity = "quantity",
  Duration = "rentalLength",
  RateType = "rateType",
  RentalRate = "rentalRate",
  SubTotal = "initialTotal",
  Tax = "tax",
  Overhead = "overhead",
  Markup = "markup",
  Total = "adjustedTotal",
}
export class RentalEquipmentGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
    super(gridId, columns, addButtonId, deleteButtonId)
  }

  async addNewRow(...values): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        return super.addNewRow(values, [UKGridColumns.RentalRate]);
      case 'US':
        return super.addNewRow(values, [USGridColumns.RentalRate, USGridColumns.Markup]);
    }
  }
}
export class CloseoutRentalEquipmentPage {
  get grid(): RentalEquipmentGrid {
    let rentalEquipmentGrid;
    if (browser.params.login.region === "UK") {
      rentalEquipmentGrid = new RentalEquipmentGrid('gridRentalEquipment', UKGridColumns, 'btnAddEquipment', 'deleteEquipmentImage');
    }
    else {
      rentalEquipmentGrid = new RentalEquipmentGrid('gridRentalEquipment', USGridColumns, 'btnAddEquipment', 'deleteEquipmentImage');
    }
    return rentalEquipmentGrid;
  }

  equipmentInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalEquipmentCost = browser.element.all(by.css('.closeout-footer-value')).last();
  projectTotal = browser.element.all(by.css('.total-value')).last();
 

  async getEquipmentInitialCost(): Promise<string> {
    return await this.equipmentInitialCost.getText();
  }

  async getTotalEquipmentCost(): Promise<string> {
    return await this.totalEquipmentCost.getText();
  }

  async getProjectTotal(): Promise<string> {
    return await this.projectTotal.getText();
  }
}; 