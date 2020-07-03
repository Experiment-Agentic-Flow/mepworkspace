import { browser, by, element, ElementFinder } from 'protractor/built';
import { CommonGridsPage } from '../../common/pages/common-grids.page';
import { formatNumber } from '@angular/common';

export class GridColumns {
  static Description = "equipment";
  static Quantity = "quantity";
  static RateType = "rateType";
  static RentalRate = "rentalRate";
  static SubTotal = "initialTotal";
  static Markup = "markup";
  static Total = "adjustedTotal";
}
export enum UKGridColumns {
  Description = "equipment",
  Quantity = "quantity",
  RentalLength = "rentalLength",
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

  async addNewRow(values: string[]): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        return super.addNewRow(values, [UKGridColumns.Markup]);
      case 'US':
        return super.addNewRow(values, [USGridColumns.RentalRate, USGridColumns.Markup]);
    }
  }

  async addMultipleRows(noOfRows: number, values: string[][]): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        return super.addMultipleRows(noOfRows, values, [UKGridColumns.Markup]);
      case 'US':
        return super.addMultipleRows(noOfRows, values, [USGridColumns.RentalRate, USGridColumns.Markup]);
    }
  }

  async calculateSubTotal(rowNumber: number): Promise<string> {
    let subTotal = 1;
    let rentalLength;

    switch (browser.params.login.region) {
      case 'UK':
        rentalLength = await this.getValueInGridCell(rowNumber, UKGridColumns.RentalLength);
        break;
      case 'US':
        rentalLength = await this.getValueInGridCell(rowNumber, USGridColumns.Duration);
        break;
    }
    const quantity = await this.getValueInGridCell(rowNumber, this.columns["Quantity"]);
    const rentalRate = await this.getValueInGridCell(rowNumber, this.columns["RentalRate"]);

    subTotal = parseFloat(quantity.replace(',', '')) * parseFloat(rentalRate.replace(',', '')) * parseFloat(rentalLength.replace(',', ''));

    return formatNumber(subTotal, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateTotal(rowNumber: number): Promise<string> {
    const subTotal = await this.getValueInGridCell(rowNumber, this.columns["SubTotal"]);
    const columnValue = [];
    let columns = [];
    let appliedValue;
    let newTotal;
    switch (browser.params.login.region) {
      case 'UK':
        columnValue[0] = await this.getValueInGridCell(rowNumber, this.columns["Markup"]);
        appliedValue = (parseFloat(subTotal.replace(',', '')) * parseFloat(columnValue[0].replace(',', ''))) / 100;
        newTotal = parseFloat(subTotal.replace(',', '')) + appliedValue;
        break;
      case 'US':
        columnValue[0] = await this.getValueInGridCell(rowNumber, this.columns["Tax"]);
        appliedValue = (parseFloat(subTotal.replace(',', '')) * parseFloat(columnValue[0].replace(',', ''))) / 100;
        newTotal = parseFloat(subTotal.replace(',', '')) + appliedValue;

        columns = [this.columns["Overhead"], this.columns["Markup"]]
        for (let coloNumber = 0; coloNumber <= columns.length - 1; coloNumber++) {
          columnValue[coloNumber] = await this.getValueInGridCell(rowNumber, columns[coloNumber]);
          appliedValue = newTotal * parseFloat(columnValue[coloNumber].replace(',', '')) / 100;
          newTotal = newTotal + appliedValue;
        }
        break;
    }
    return formatNumber(newTotal, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateTotalCost(): Promise<string> {
    let totalCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowTotal = await this.getValueInGridCell(rowNumber, this.columns["Total"]);
      totalCost = parseFloat(rowTotal.replace(',', '')) + totalCost;
    }
    return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateInitialCost(): Promise<string> {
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

  addPrelimsButton = browser.element(by.id('btnAddEquipment'));
  newAddPrelimsDescription = browser.element(by.css('[aria-rowindex="1"]')).element(by.css('input[role="textbox"]'));
  deletePrelimsDescription = browser.element(by.css('[aria-rowindex="1"]')).element(by.css('.dx-template-wrapper .btn'));
  prelimsInitialCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(0);
  totalPrelimsCostFooterTitle = browser.element.all(by.css('.closeout-footer-title')).get(1);
  totalLabourHoursTitle = browser.element.all(by.css('.total-title')).get(0);
  estimateTotalTitle = browser.element.all(by.css('.total-title')).get(1);
  subTotalHeader = browser.element(by.css('[data-test-header="initialTotal"]'));
  totalHeader = browser.element(by.css('[data-test-header="adjustedTotal"]'));
  equipmentInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalEquipmentCost = browser.element.all(by.css('.closeout-footer-value')).last();
  projectTotal = browser.element.all(by.css('.total-value')).last();
  overheadsButton = element(by.id('btnNext'));

  closeoutRentalEquipmentGrid = browser.element(by.id('gridRentalEquipment'));

  rentalEquipmentGrid = element(by.id('gridRentalEquipment')).element(by.css('div[class^="dx-datagrid-rowsview"]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
  allDataRowsInGrid = this.rentalEquipmentGrid.all(by.css('tr[class^="dx-row dx-data-row"]'));
  deleteEquipmentImage = browser.element(by.id('deleteEquipmentImage'));
  taxTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Tax"]'));
  overheadTitle = browser.element(by.css('[role="columnheader"][aria-label="Column Overhead"]'));
  taxTextBoxes = browser.element.all(by.css('[data-test-field="tax"]'));
  overheadTextBoxes = browser.element.all(by.css('[data-test-field="overhead"]'));

  async clickAddPrelimsButton(): Promise<void> {
    await this.addPrelimsButton.click();
  }

  async getSubTotalHeader(): Promise<string> {
    return await this.subTotalHeader.getText();
  }

  async getTotalHeader(): Promise<string> {
    return await this.totalHeader.getText();
  }

  async getEquipmentInitialCost(): Promise<string> {
    return await this.equipmentInitialCost.getText();
  }

  async getTotalEquipmentCost(): Promise<string> {
    return await this.totalEquipmentCost.getText();
  }

  async getProjectTotal(): Promise<string> {
    return await this.projectTotal.getText();
  }

  async getAddPrelimsButtonText(): Promise<string> {
    return await this.addPrelimsButton.getText();
  }

  async getNewAddPrelimsDescription(): Promise<string> {
    return await this.newAddPrelimsDescription.getAttribute('value');
  }

  async getDeletePrelimsDescription(): Promise<string> {
    return await this.deletePrelimsDescription.getAttribute('title');
  }

  async getPrelimsInitialCostFooterTitleText(): Promise<string> {
    return await this.prelimsInitialCostFooterTitle.getText();
  }

  async getTotalPrelimsCostFooterTitleText(): Promise<string> {
    return await this.totalPrelimsCostFooterTitle.getText();
  }

  async getTotalLabourHoursTitleText(): Promise<string> {
    return await this.totalLabourHoursTitle.getText();
  }

  async getEstimateTotalTitleText(): Promise<string> {
    return await this.estimateTotalTitle.getText();
  }

  async getOverheadsButtonText(): Promise<string> {
    return await this.overheadsButton.getText();
  }

  async isTaxColumnTitleDisplayed(): Promise<boolean> {
    return this.taxTitle.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isOverheadColumnTitleDisplayed(): Promise<boolean> {
    return this.overheadTitle.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isTaxColumnTextboxesDisplayed(): Promise<number> {
    return this.taxTextBoxes.count().then((cnt) => {
      return cnt;
    });
  }

  async isOverheadColumnTextboxesDisplayed(): Promise<number> {
    return this.overheadTextBoxes.count().then((cnt) => {
      return cnt;
    });
  }

}; 