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
  RentalLength = "rentalLength",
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

  async addNewRow(values: string[]): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        return super.addNewRow(values, [UKGridColumns.RentalRate]);
      case 'US':
        return super.addNewRow(values, [USGridColumns.RentalRate, USGridColumns.Markup]);
    }
  }

  async addMultipleRows(noOfRows: number, values: string[][]): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        return super.addMultipleRows(noOfRows, values, [UKGridColumns.RentalRate]);
      case 'US':
        return super.addMultipleRows(noOfRows, values, [USGridColumns.RentalRate, USGridColumns.Markup]);
    }
  }

  async calculateSubTotal(rowNumber: number): Promise<string> {
    let subTotal = 1;
    let rentalLength;

    switch (browser.params.login.region) {
      case 'UK':
        rentalLength = await this.getValueInGridCell(rowNumber, UKGridColumns.Duration);
        break;
      case 'US':
        rentalLength = await this.getValueInGridCell(rowNumber, USGridColumns.RentalLength);
        break;
    }
    const quantity = await this.getValueInGridCell(rowNumber, GridColumns.Quantity);
    const rentalRate = await this.getValueInGridCell(rowNumber, GridColumns.RentalRate);

    subTotal = parseFloat(quantity.replace(',', '')) * parseFloat(rentalRate.replace(',', '')) * parseFloat(rentalLength.replace(',', ''));

    return formatNumber(subTotal, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateTotal(rowNumber: number): Promise<string> {
    const subTotal = await this.getValueInGridCell(rowNumber, GridColumns.SubTotal);
    let newTotal = parseFloat(subTotal.replace(',',''));
    let columns: string[];
    let colValue;
    let appliedValue;

    switch (browser.params.login.region) {
      case 'UK':
        const markUp = await this.getValueInGridCell(rowNumber, GridColumns.Markup);
        const appliedMarkup = (parseFloat(subTotal.replace(',', '')) * parseFloat(markUp.replace(',', ''))) / 100;
        newTotal = parseFloat(subTotal.replace(',', '')) + appliedMarkup;
        break;
      case 'US':
        columns = [USGridColumns.Tax, USGridColumns.Overhead, USGridColumns.Markup]
        for (let colNumber = 0; colNumber <= columns.length - 1; colNumber++) {
          colValue = await this.getValueInGridCell(rowNumber, columns[colNumber]);
          appliedValue = newTotal * parseFloat(colValue.replace(',', '')) / 100;
          newTotal = newTotal + appliedValue;
        }
        break;
    }
    return formatNumber(newTotal, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateTotalEquipmentCost(): Promise<string> {
    let totalCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowTotal = await this.getValueInGridCell(rowNumber, GridColumns.Total);
      totalCost = parseFloat(rowTotal.replace(',', '')) + totalCost;
    }
    return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateEquipmentInitialCost(): Promise<string> {
    let initialCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowSubTotal = await this.getValueInGridCell(rowNumber, GridColumns.SubTotal);
      initialCost = parseFloat(rowSubTotal.replace(',', '')) + initialCost;
    }
    return formatNumber(initialCost, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateProjectTotal(totalCost: string, projectTotal: string): Promise<string> {
    const expectedProjectTotal = parseFloat(projectTotal.replace(',', '').replace(browser.params.login.currency, '')) + parseFloat(totalCost.replace(',', '').replace(browser.params.login.currency, ''));
    return formatNumber(expectedProjectTotal, '' + browser.params.login.browserLocale, '1.2-2');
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