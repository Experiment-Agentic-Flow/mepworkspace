import { browser, by } from 'protractor/built';
import { formatNumber } from '@angular/common';
import { CommonGridsPage } from '../../../common/pages/common-grids.page';
import { CloseoutPage } from '../../pages/closeout.page';

export class GEGridColumns {
  static Description = "generalExpense";
  static Quantity = "quantity";
  static Cost = "cost";
  static SubTotal = "initialTotal";
  static Markup = "markup";
  static Total = "adjustedTotal";
}
export enum GEUKGridColumns {
  Description = "generalExpense",
  Quantity = "quantity",
  Cost = "cost",
  SubTotal = "initialTotal",
  Markup = "markup",
  Total = "adjustedTotal",
}
export enum GEUSGridColumns {
  Description = "generalExpense",
  Quantity = "quantity",
  Cost = "cost",
  SubTotal = "initialTotal",
  Tax = "tax",
  Overhead = "overhead",
  Markup = "markup",
  Total = "adjustedTotal",
}
export class GeneralExpensesGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
    super(gridId, columns, addButtonId, deleteButtonId)
  }

  async addNewRow(...values): Promise<void> {
    switch (browser.params.login.region) {
      case 'UK':
        return super.addNewRow(values, [GEUKGridColumns.Cost]);
      case 'US':
        return super.addNewRow(values, [GEUSGridColumns.Cost, GEUSGridColumns.Markup]);
    }
  }

  async calculateTotalGeneralExpensesCost(totalColumn: string): Promise<string> {
    let totalCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowTotal = await this.getValueInGridCell(rowNumber, GEGridColumns.Total);
      totalCost = parseFloat(rowTotal.replace(',', '')) + totalCost;
    }
    return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');
  }

  async calculateGeneralExpensesInitialCost(subTotalColumn: string): Promise<string> {
    let initialCost = 0;
    const noOfRows = await this.getNumberOfAllDataRows();
    for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
      const rowSubTotal = await this.getValueInGridCell(rowNumber, GEGridColumns.SubTotal);
      initialCost = parseFloat(rowSubTotal.replace(',', '')) + initialCost;
    }
    return formatNumber(initialCost, '' + browser.params.login.browserLocale, '1.2-2');
  }
}

export class CloseoutGeneralExpensesPage {
  get grid(): GeneralExpensesGrid {
    let generalExpensesGrid;
    if (browser.params.login.region === "UK") {
      generalExpensesGrid = new GeneralExpensesGrid('gridGeneralExpense', GEUKGridColumns, 'btnAddGeneralExpense', 'deleteGEImage');
    }
    else {
      generalExpensesGrid = new GeneralExpensesGrid('gridGeneralExpense', GEUSGridColumns, 'btnAddGeneralExpense', 'deleteGEImage');
    }
    return generalExpensesGrid;
  }

  generalExpensesInitialCost = browser.element.all(by.css('.closeout-footer-value')).first();
  totalGeneralExpensesCost = browser.element.all(by.css('.closeout-footer-value')).last();
  addGeneralExpensesButton = browser.element(by.id('btnAddGeneralExpense'));
  subcontractorButton = browser.element(by.id('btnNext'));

  async getGeneralExpensesInitialCost(): Promise<string> {
    return await this.generalExpensesInitialCost.getText();
  }

  async getTotalGeneralExpensesCost(): Promise<string> {
    return await this.totalGeneralExpensesCost.getText();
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

  async isAddGeneralExpensesButtonDisplayed(): Promise<boolean> {
    return this.addGeneralExpensesButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async isSubcontractorsButtonDisplayed(): Promise<boolean> {
    return this.subcontractorButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async getSubcontractorButtonText(): Promise<string> {
    return await this.subcontractorButton.getText();
  }

}; 