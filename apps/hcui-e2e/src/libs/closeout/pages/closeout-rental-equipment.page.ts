import { browser, by, element, $, $$, protractor, ElementFinder } from 'protractor/built';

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
export class CloseoutRentalEquipmentPage {
  addPrelimsButton = browser.element(by.id('btnAddEquipment'));
  newAddPrelimsDescription = browser.element(by.css('[aria-rowindex="3"]')).element(by.css('input[role="textbox"]'));
  deletePrelimsDescription = browser.element(by.css('[aria-rowindex="3"]')).element(by.css('.dx-template-wrapper .btn'));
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
  rentalEquipmentGrid = element(by.id('gridRentalEquipment')).element(by.css('div[class^="dx-datagrid-rowsview"]')).element(by.css('table[class^="dx-datagrid-table"]')).element(by.tagName('tbody'));
  allDataRowsInGrid = this.rentalEquipmentGrid.all(by.css('tr[class^="dx-row dx-data-row"]'));
  getGridCell(rowNumber: number, column: RentalEquipmentGridColumns): ElementFinder {
    return this.rentalEquipmentGrid.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
  }
  getRequiredRow(rowNumber: number): ElementFinder { return this.allDataRowsInGrid.get(rowNumber); }
  getGridInputBox(rowNumber: number, column: RentalEquipmentGridColumns): ElementFinder {
    if (column === RentalEquipmentGridColumns.Description) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(0).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.Quantity) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(1).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.RentalLength) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(2).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.RateType) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(3).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.RentalRate) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(4).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.SubTotal) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(5).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.Tax) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(6).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.Overhead) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(7).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.Markup) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(8).element(by.css('input[class="dx-texteditor-input"]'));
    } else if (column === RentalEquipmentGridColumns.Total) {
      return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(9).element(by.css('input[class="dx-texteditor-input"]'));
    }
  }

  async getAllCellValuesForRow(rowNumber: number) {
    const allCellValues = [];
    const keys = Object.keys(RentalEquipmentGridColumns);
    for (let i = 0; i <= keys.length - 1; i++) {
      const cellValue = await this.getGridCell(rowNumber, RentalEquipmentGridColumns[keys[i]]).getText();
      allCellValues.push(cellValue);
    }
    return allCellValues;
  }

  async getValueInGridCell(rowNumber: number, column: RentalEquipmentGridColumns): Promise<string> {
    return await this.getGridCell(rowNumber, column).getText();
  }

  async enterNewValueInGridCell(rowNumber: number, column: RentalEquipmentGridColumns, value: string): Promise<void> {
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
}; 