import { browser, by } from 'protractor/built';
import { formatNumber } from '@angular/common';
import { CommonGridsPage } from '../../../common/pages/common-grids.page';
import { CloseoutPage } from '../../pages/closeout.page';

export class RentalEquipmentGridColumns {
  static Description = "equipment";
  static Quantity = "quantity";
  static Duration = "rentalLength";
  static RateType = "rateType";
  static RentalRate = "rentalRate";
  static SubTotal = "initialTotal";
  static Markup = "markup";
  static Total = "adjustedTotal";
}
export enum RentalEquipmentUKGridColumns {
  Description = "equipment",
  Quantity = "quantity",
  Duration = "rentalLength",
  RateType = "rateType",
  RentalRate = "rentalRate",
  SubTotal = "initialTotal",
  Markup = "markup",
  Total = "adjustedTotal",
}
export enum RentalEquipmentUSGridColumns {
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
        return super.addNewRow(values, [RentalEquipmentUKGridColumns.RentalRate]);
      case 'US':
        return super.addNewRow(values, [RentalEquipmentUSGridColumns.RentalRate, RentalEquipmentUSGridColumns.Markup]);
    }
  }

  async calculateTotalEquipmentCost(totalColumn: string): Promise<string> {
    let totalCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowTotal = await this.getValueInGridCell(rowNumber, totalColumn);
      totalCost = parseFloat(rowTotal.replace(',', '')) + totalCost;
    }
    return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateEquipmentInitialCost(subTotalColumn: string): Promise<string> {
    let initialCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowSubTotal = await this.getValueInGridCell(rowNumber, subTotalColumn);
      initialCost = parseFloat(rowSubTotal.replace(',', '')) + initialCost;
    }
    return formatNumber(initialCost, '' + browser.params.login.browserLocale, '1.2-2');
  }
}
export class CloseoutRentalEquipmentPage {
  get grid(): RentalEquipmentGrid {
    let rentalEquipmentGrid;
    if (browser.params.login.region === "UK") {
      rentalEquipmentGrid = new RentalEquipmentGrid('gridRentalEquipment', RentalEquipmentUKGridColumns, 'btnAddEquipment', 'deleteEquipmentImage');
    }
    else {
      rentalEquipmentGrid = new RentalEquipmentGrid('gridRentalEquipment', RentalEquipmentUSGridColumns, 'btnAddEquipment', 'deleteEquipmentImage');
    }
    return rentalEquipmentGrid;
  }

  equipmentInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalEquipmentCost = browser.element.all(by.css('.closeout-footer-value')).last();
  addRentalEquipmentButton = browser.element(by.id('btnAddEquipment'));
  generalExpensesButton = browser.element(by.id('btnNext'));

  async getEquipmentInitialCost(): Promise<string> {
    return await this.equipmentInitialCost.getText();
  }

  async getTotalEquipmentCost(): Promise<string> {
    return await this.totalEquipmentCost.getText();
  }

  async getTotalLaborHours(): Promise<string> {
    const closeoutPage = new CloseoutPage();

    const totalLaborHours = await closeoutPage.getTotalLaborHours();
    return totalLaborHours;
  }

  async getProjectTotal(): Promise<string> {
    const closeoutPage = new CloseoutPage();
    
    const projectTotal = await closeoutPage.getProjectTotal();
    return projectTotal;
  }

  async calculateProjectTotal(totalCost: string, projectTotal: string): Promise<string> {
    const expectedProjectTotal = parseFloat(projectTotal.replace(',', '').replace(browser.params.login.currency, '')) + parseFloat(totalCost.replace(',', '').replace(browser.params.login.currency, ''));
    return formatNumber(expectedProjectTotal, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async isAddRentalEquipmentButtonDisplayed(): Promise<boolean> {
    return this.addRentalEquipmentButton.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    });
  }

  async isGeneralExpensesButtonDisplayed(): Promise<boolean> {
    return this.generalExpensesButton.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    });
  }

}; 