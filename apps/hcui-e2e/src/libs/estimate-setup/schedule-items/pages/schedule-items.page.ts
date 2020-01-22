import { browser, by, ElementFinder, protractor, ElementArrayFinder } from "protractor";

export enum ScheduleItemsGridColumns {
  Symbol = "symbol",
  Description = "description",
  ItemType = "itemTypeId",
  Labor = "labor",
  Price = "price",
  QuantityIs = "quantityType",
};
export class ScheduleItemsPage {
  scheduleItemsGrid = browser.element(by.id('scheduleItemsGrid'));
  scheduleItemsTable = this.scheduleItemsGrid.element(by.css('div[class^="dx-datagrid-rowsview "]')).element(by.css('table[class^="dx-datagrid-table "]')).element(by.tagName('tbody'));
  allDataRows = this.scheduleItemsTable.all(by.css('tr[class^="dx-row dx-data-row "]'));

  getRequiredRow(rowNumber: number): ElementFinder { return this.allDataRows.get(rowNumber); }
  getAllColumnsInARow(rowNumber: number): ElementArrayFinder { return this.getRequiredRow(rowNumber).all(by.tagName('td')); }
  getGridInputBox(rowNumber: number, column: ScheduleItemsGridColumns): ElementFinder {
    const columnNumber = this.getColumnIndex(column);
    return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('input[class="dx-texteditor-input"]'));
  }
  getInvalidErrorMessageElement(rowNumber: number, column: ScheduleItemsGridColumns): ElementFinder {
    const columnNumber = this.getColumnIndex(column);
    return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('div[class^="dx-invalid-message "]'));
  }
  getGridCell(rowNumber: number, column: ScheduleItemsGridColumns): ElementFinder {
    return this.scheduleItemsTable.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
  }

  getColumnIndex(column: ScheduleItemsGridColumns): number {
    return Object.keys(ScheduleItemsGridColumns).map(key => ScheduleItemsGridColumns[key]).indexOf(column);
  }
  itemTypedropDown = browser.element(by.css('div[class="dx-texteditor-buttons-container"]'));
  elementOfItemTypeDropDown=browser.element(by.css('div[class="dx-overlay-content dx-popup-normal"]')).all(by.css('div[class^="dx-item dx-list-item"]'));
    

  async isInvalidErrorMessageDisplayed(rowNumber: number, column: ScheduleItemsGridColumns): Promise<boolean> {
    return this.getInvalidErrorMessageElement(rowNumber, column).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async getInvalidErrorMessage(rowNumber: number, column: ScheduleItemsGridColumns): Promise<string> {
    const isInvalidErrorMessageDisplayed = await this.isInvalidErrorMessageDisplayed(rowNumber, column);
    if (isInvalidErrorMessageDisplayed === true) {
      return await this.getInvalidErrorMessageElement(rowNumber, column).getText();
    } else {
      return '';
    }
  }

  async clearGridCell(rowNumber: number, column: ScheduleItemsGridColumns): Promise<void> {
    await this.clickGridCell(rowNumber, column);
    await this.getGridInputBox(rowNumber, column).clear();
  }

  async clickGridCell(rowNumber: number, column: ScheduleItemsGridColumns): Promise<void> {
    await this.getGridCell(rowNumber, column).click();
  }

  async enterValueInItemTypeBox(rowNumber: number, column: ScheduleItemsGridColumns, value: string): Promise<void> {
    await this.getGridInputBox(rowNumber, column).sendKeys(value);
  }

  async getNumberOfRows(): Promise<number> {
    return this.allDataRows.count();
  }

  async isGridInputBoxDisplayed(rowNumber: number, column: ScheduleItemsGridColumns): Promise<boolean> {
    return await this.getGridInputBox(rowNumber, column).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async enterNewValueInGridCell(rowNumber: number, column: ScheduleItemsGridColumns, value: string): Promise<void> {
    const gridInputBoxDisplayed = await this.isGridInputBoxDisplayed(rowNumber, column);
    if (gridInputBoxDisplayed === false) {
      await this.clickGridCell(rowNumber, column);
    } else { }
    await this.getGridInputBox(rowNumber, column).clear();
    await this.getGridInputBox(rowNumber, column).sendKeys(value);
  }

  async tabToNextCell(rowNumber: number, column: ScheduleItemsGridColumns): Promise<void> {
    await this.getGridInputBox(rowNumber, column).sendKeys(protractor.Key.TAB);
  }

  async acceptNewGridValueUsingEnterKey(rowNumber: number, column: ScheduleItemsGridColumns): Promise<void> {
    await this.getGridInputBox(rowNumber, column).sendKeys(protractor.Key.ENTER);
  }

  async getCountOfItemTypeDropDownList(rowNumber:number,column:ScheduleItemsGridColumns){
    await this.clickGridCell(rowNumber,column);
    const noOfAllItems = this.elementOfItemTypeDropDown.count();
    return noOfAllItems;
  }
}