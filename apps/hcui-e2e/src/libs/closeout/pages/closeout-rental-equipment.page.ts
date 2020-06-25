import { browser, by, element, protractor, ElementFinder } from 'protractor/built';
import { CommonGridsPage } from '../../common/pages/commonGridsPage.page';

export enum RentalEquipmentGridColumns {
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
declare interface GridColumnsx {
  USRentalEquipmentGridColumns: {
    Description: "equipment",
    Quantity: "quantity",
    RentalLength: "rentalLength",
    RateType: "rateType",
    RentalRate: "rentalRate",
    SubTotal: "initialTotal",
    Tax: "tax",
    Overhead: "overhead",
    Markup: "markup",
    Total: "adjustedTotal",
  },
  UKRentalEquipmentGridColumns: {
    Description: "equipment",
    Quantity: "quantity",
    Duration: "rentalLength",
    RateType: "rateType",
    RentalRate: "rentalRate",
    SubTotal: "initialTotal",
    Markup: "markup",
    Total: "adjustedTotal",
  }
}



export class UKGridColumns {
  Description = "equipment";
  Quantity = "quantity";
  Duration = "rentalLength";
  RateType = "rateType";
  RentalRate = "rentalRate";
  SubTotal = "initialTotal";
  Markup = "markup";
  Total = "adjustedTotal";
}

export class USGridColumns {
  Description = "equipment";
  Quantity = "quantity";
  RentalLength = "rentalLength";
  RateType = "rateType";
  RentalRate = "rentalRate";
  SubTotal = "initialTotal";
  Tax = "tax";
  Overhead = "overhead";
  Markup = "markup";
  Total = "adjustedTotal";
}


export class CloseoutRentalEquipmentPage {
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

  get grid() {
    let commonGridsPage;
    if(this.region === "UK"){
      commonGridsPage = new CommonGridsPage<UKGridColumns>('gridRentalEquipment', new UKGridColumns());
    }
    else{
      commonGridsPage = new CommonGridsPage<USGridColumns>('gridRentalEquipment', new USGridColumns());    
    }
    return commonGridsPage;
  }

  region;
  constructor(region) {
    this.region = region;
  }

  getDeleteEquipmentImage(rowNumber: number): ElementFinder {
    return this.getRequiredRow(rowNumber).element(by.id('deleteEquipmentImage'));
  }
  getGridCell(rowNumber: number, column: RentalEquipmentGridColumns): ElementFinder {
    return this.rentalEquipmentGrid.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
  }
  getRequiredRow(rowNumber: number): ElementFinder { return this.allDataRowsInGrid.get(rowNumber); }
  getColumnIndex(column: RentalEquipmentGridColumns): number {
    return Object.keys(RentalEquipmentGridColumns).map(key => RentalEquipmentGridColumns[key]).indexOf(column);
  }
  getGridInputBox(rowNumber: number, column: RentalEquipmentGridColumns): ElementFinder {
    const columnNumber = this.getColumnIndex(column);
    return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('input[class="dx-texteditor-input"]'));
  }

  async clickDeleteEquipmentImage(rowNumber: number): Promise<void> {
    await this.getDeleteEquipmentImage(rowNumber).click();
  }
  async getAllCellValuesForRow(rowNumber: number): Promise<string[]> {
    const allCellValues = [];
    const keys = Object.keys(RentalEquipmentGridColumns);
    for (let i = 0; i <= keys.length - 1; i++) {
      const cellValue = await this.getGridCell(rowNumber, RentalEquipmentGridColumns[keys[i]]).getText();
      allCellValues.push(cellValue);
    }
    return allCellValues;
  }

  async isGridInputBoxDisplayed(rowNumber: number, column: RentalEquipmentGridColumns): Promise<boolean> {
    return await this.getGridInputBox(rowNumber, column).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async getValueInGridCell(rowNumber: number, column: RentalEquipmentGridColumns): Promise<string> {
    return await this.getGridCell(rowNumber, column).getText();
  }

  async enterNewValueInGridCell(rowNumber: number, column: RentalEquipmentGridColumns, value: string): Promise<void> {
    const gridInputBoxDisplayed = await this.isGridInputBoxDisplayed(rowNumber, column);
    if (gridInputBoxDisplayed === true) { } else {
      await this.clickGridCell(rowNumber, column);
    }
    await this.getGridInputBox(rowNumber, column).sendKeys(value);
  }

  async tabToNextCell(rowNumber: number, column: RentalEquipmentGridColumns): Promise<void> {
    await this.getGridInputBox(rowNumber, column).sendKeys(protractor.Key.TAB);
  }

  async acceptNewGridValueUsingEnterKey(rowNumber: number, column: RentalEquipmentGridColumns): Promise<void> {
    await this.getGridInputBox(rowNumber, column).sendKeys(protractor.Key.ENTER);
  }

  async getNumberOfDataRows(): Promise<number> {
    return await this.allDataRowsInGrid.count();
  }

  async clearGridCell(rowNumber: number, column: RentalEquipmentGridColumns): Promise<void> {
    await this.clickGridCell(rowNumber, column);
    await this.getGridInputBox(rowNumber, column).clear();
  }

  async clickGridCell(rowNumber: number, column: RentalEquipmentGridColumns): Promise<void> {
    await this.getGridCell(rowNumber, column).click();
  }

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