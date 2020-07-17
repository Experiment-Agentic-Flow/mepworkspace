import { browser, by, ElementFinder, protractor, ElementArrayFinder } from "protractor";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../../common/utils/browser-wait-helper.util";

export enum ScheduleItemsGridColumns {
  Symbol = "symbol",
  Description = "description",
  ItemType = "itemTypeId",
  Labor = "laborHours",
  Price = "unitPrice",
  QuantityIs = "quantityType",
};
export class ScheduleItemsPage {
  scheduleItemsGrid = browser.element(by.id('scheduleItemsGrid'));
  scheduleItemsTable = this.scheduleItemsGrid.element(by.css('div[class^="dx-datagrid-rowsview "]')).element(by.css('table[class^="dx-datagrid-table "]')).element(by.tagName('tbody'));
  allDataRows = this.scheduleItemsTable.all(by.css('tr[class^="dx-row dx-data-row "]'));
  itemTypeDropDownList = browser.element(by.css('div[class^="dx-overlay-content dx-popup-normal"]')).element(by.css('div[class="dx-popup-content"]')).element(by.css('div[role="listbox"]')).element(by.css('div[class="dx-scrollable-wrapper"]')).element(by.css('div[class="dx-scrollable-content"]')).element(by.css('div[class="dx-scrollview-content"]'));
  allItemsInItemTypeDropDownList = this.itemTypeDropDownList.all(by.css('div[class^="dx-item dx-list-item"]'));
  selectSystemsButton = browser.element(by.id('btnNextSystems'));

  getDeleteButtonForRow(rowNumber: number): ElementFinder { return browser.element(by.id("delete-item-" + rowNumber)); }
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
    if (column === ScheduleItemsGridColumns.ItemType || column === ScheduleItemsGridColumns.QuantityIs) {
      const columnNumber = this.getColumnIndex(column);
      return this.getAllColumnsInARow(rowNumber).get(columnNumber);
    } else {
      return this.scheduleItemsTable.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
    }
  }
  getItemTypeDropDownButton(rowNumber: number): ElementFinder {
    const columnNumber = this.getColumnIndex(ScheduleItemsGridColumns.ItemType);
    return this.getAllColumnsInARow(rowNumber).get(columnNumber).element(by.css('div[class="dx-dropdowneditor-icon"]'));
  }

  getQuantityIsDropDownButton(rowNumber: number): ElementFinder {
    const columnNumber = this.getColumnIndex(ScheduleItemsGridColumns.QuantityIs);
    return this.getAllColumnsInARow(rowNumber).get(columnNumber).element(by.css('div[class="dx-dropdowneditor-icon"]'));
  }

  getColumnIndex(column: ScheduleItemsGridColumns): number {
    return Object.keys(ScheduleItemsGridColumns).map(key => ScheduleItemsGridColumns[key]).indexOf(column);
  }

  async getValueInGridCell(rowNumber: number, column: ScheduleItemsGridColumns): Promise<string> {
    return this.getGridCell(rowNumber, column).getText();
  }

  async getAllCellValuesForRow(rowNumber: number): Promise<string[]> {
    const allCellValues = [];
    const keys = Object.keys(ScheduleItemsGridColumns);
    for (let i = 0; i <= keys.length - 1; i++) {
      const cellValue = await this.getGridCell(rowNumber, ScheduleItemsGridColumns[keys[i]]).getText();
      allCellValues.push(cellValue);
    }
    return allCellValues;
  }

  async isItemTypeDropDownButtonDisplayed(rowNumber: number): Promise<boolean> {
    return await this.getItemTypeDropDownButton(rowNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async clickSelectSystemButton(): Promise<void> {
    const systemsPage = new SystemsPage();
    
    await this.selectSystemsButton.click();
    await browserWaitUntilElementIsClickable(systemsPage.addSystemButton, 120000);
}

  async selectItemTypeFromDropDownList(rowNumber: number, itemTypeToSelect: string): Promise<void> {
    const itemTypeDropDownListIsDisplayed = await this.isItemTypeDropDownListDisplayed();
    if (itemTypeDropDownListIsDisplayed === false) {
      await this.clickItemTypeDropDownButton(rowNumber);
    } else { }
    await this.allItemsInItemTypeDropDownList.filter(async (itemType) => {
      const itemTypeText = await itemType.getText();
      return itemTypeText === itemTypeToSelect;
    }).click();
  }

  async getAllItemTypes(rowNumber: number): Promise<string[]> {
    const noOfItemTypes = await this.getNumberOfItemsInItemTypeDropDownList(rowNumber);
    const allItemTypes: string[] = [];
    for (let i = 0; i <= noOfItemTypes - 1; i++) {
      const itemType = await this.allItemsInItemTypeDropDownList.get(i).getText();
      allItemTypes.push(itemType);
    }
    return allItemTypes;
  }

  async isItemTypeDropDownListDisplayed(): Promise<boolean> {
    return await this.itemTypeDropDownList.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    })
  }

  async getNumberOfItemsInItemTypeDropDownList(rowNumber: number): Promise<number> {
    const itemTypeDropDownListIsDisplayed = await this.isItemTypeDropDownListDisplayed();
    if (itemTypeDropDownListIsDisplayed === false) {
      await this.clickItemTypeDropDownButton(rowNumber);
    } else { }
    return this.allItemsInItemTypeDropDownList.count();
  }

  async clickItemTypeDropDownButton(rowNumber: number): Promise<void> {
    const itemTypeDropDownButtonDisplayed = await this.isItemTypeDropDownButtonDisplayed(rowNumber);
    if (itemTypeDropDownButtonDisplayed === false) {
      await this.clickGridCell(rowNumber, ScheduleItemsGridColumns.ItemType);
    } else { }
    await this.getItemTypeDropDownButton(rowNumber).click();
  }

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
    const gridInputBoxDisplayed = await this.isGridInputBoxDisplayed(rowNumber, column);
    if (gridInputBoxDisplayed === false) {
      await this.clickGridCell(rowNumber, column);
    } else { }
    await this.getGridInputBox(rowNumber, column).sendKeys(protractor.Key.TAB);
  }

  async acceptNewGridValueUsingEnterKey(rowNumber: number, column: ScheduleItemsGridColumns): Promise<void> {
    await this.getGridInputBox(rowNumber, column).sendKeys(protractor.Key.ENTER);
  }

  async clickDeleteButton(rowNumber: number): Promise<void> {
    await this.getDeleteButtonForRow(rowNumber).click();
  }

  async deleteScheduleItem(itemName: string): Promise<void> {
    let rowNumber: number = 0;

    const noOfRows = await this.allDataRows.count();
    for(let i=0; i<=noOfRows-1; i++){
      const columnIndex = await this.getColumnIndex(ScheduleItemsGridColumns.Symbol);
      const scheuleItemName = await this.allDataRows.get(i).all(by.tagName('td')).get(columnIndex).getText();
      if(scheuleItemName.includes(itemName)){
        rowNumber = i;
      }
    }
    await this.clickDeleteButton(rowNumber);
  }

  async isDeleteButtonEnabled(rowNumber: number): Promise<boolean> {
    return this.getDeleteButtonForRow(rowNumber).isEnabled().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async canDeleteRow(rowNumber: number): Promise<boolean> {
    const className = await  this.getRequiredRow(rowNumber).getAttribute('class');
    if(className.includes('disabledTrashCan')){
      return false;
    }else{
      return true;
    }
  }
}
