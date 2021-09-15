import { by, ElementFinder, browser, ElementArrayFinder, protractor, element } from "protractor";
import * as webdriver from 'selenium-webdriver';
import { EventHandler } from "../../common/handlers/event-handler";
import { BrowserWaitHelper } from "../../common/helpers/common/browser-wait.helper";
import { BrowserWait } from "../../common/resources/errors/errors.resources.json";
import { AddGroupingContainerPage } from "../estimates/summary/add-grouping-container.page";
import { SummaryGroupByColumns } from "../estimates/summary/summary-grid.columns";

export class CommonGridsPage {
    private grid;
    public columns: {};
    private addButton?;
    public gridId;
    private deleteButtonId?;

    constructor(gridId: string, columns: {}, addButtonId?: string, deleteButtonId?: string) {
        this.gridId = gridId;
        this.grid = browser.element(by.id('' + gridId));
        this.columns = columns;
        this.addButton = browser.element(by.id('' + addButtonId));
        this.deleteButtonId = deleteButtonId;
    }

    eventHandler = new EventHandler();
    //element finders
    getGridCell(rowNumber: number, column: string): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.grid.all(by.css('[data-test-field="' + column + '"]')).get(rowIndex);
    }

    getGridRow(rowNumber: number): ElementFinder {
        return this.grid.all(by.css('[aria-colindex="1"]')).get(rowNumber);
    }

    public getAllDataRowsInGrid(): ElementArrayFinder {
        return this.grid.all(by.css('tr[class^="dx-row dx-data-row"]'));
    }

    public getFreespaceRow(): ElementFinder {
        return this.grid.element(by.css('tr[class^="dx-row dx-freespace-row"]'));
    }

    private getRequiredRow(rowNumber: number): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.getAllDataRowsInGrid().get(rowIndex);
    }
    private getColumnIndex(column: string): number {
        return Object.keys(this.columns).map(key => this.columns[key]).indexOf(column);
    }

    private getGridCellInputBox(rowNumber: number, column): ElementFinder {
        const columnNumber = this.getColumnIndex(column);
        return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('[class^="dx-show-invalid-badge"]')).element(by.css('input[class="dx-texteditor-input"]'));
    }
    private getDeleteButton(rowNumber: number): ElementFinder {
        return this.getRequiredRow(rowNumber).element(by.id('' + this.deleteButtonId));
    }

    private getGroupHeaderRow(groupRowValue): ElementFinder {
        return this.grid.all(by.css('[data-test-group-value="' + groupRowValue + '"]')).first().element(by.xpath('ancestor::tr'));
    }

    private getGroupToggleArrow(requiredHeaderRowText): ElementFinder {
        return this.getGroupHeaderRow(requiredHeaderRowText)
            .element(by.css('td[class="dx-command-expand dx-datagrid-group-space dx-datagrid-expand dx-selection-disabled"]'));
    }

    private getAllSelectRowCheckboxes(): ElementArrayFinder { return this.grid.all(by.css('div[class^="dx-select-checkbox"]')) };

    private getAllColumnsInGroupHeaderRow(requiredHeaderRowText): ElementArrayFinder {
        return this.getGroupHeaderRow(requiredHeaderRowText).all(by.tagName("td"));
    }

    //grid cell functions
    private async isGridCellInputBoxDisplayed(rowNumber: number, column): Promise<boolean> {
        return await this.getGridCellInputBox(rowNumber, column).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickGridCell(rowNumber: number, column): Promise<void> {
        //await this.eventHandler.Click(this.getGridCell(rowNumber, column));
        await this.getGridCell(rowNumber, column).click();
    }

    async clickSpecificRow(rowNumber: number): Promise<void> {
        await this.getGridRow(rowNumber).click();
    }

    async enterNewValueInGridCell(rowNumber: number, column, value: string, keyToAccept?: string): Promise<void> {
        const gridInputBoxDisplayed = await this.isGridCellInputBoxDisplayed(rowNumber, column);

        if (gridInputBoxDisplayed === false) {
            await this.clickGridCell(rowNumber, column);
        }
        await this.getGridCellInputBox(rowNumber, column).sendKeys(value.replace(',', '') + keyToAccept);
    }

    async clickFreespaceRow(): Promise<void> {
        await browser.actions().mouseMove(this.getFreespaceRow());
        await new EventHandler().Click(this.getFreespaceRow());
    }

    async tabToNextCell(rowNumber: number, column): Promise<void> {
        await this.eventHandler.sendKeys(protractor.Key.TAB, this.getGridCellInputBox(rowNumber, column));
    }

    async acceptNewGridValueUsingEnterKey(rowNumber: number, column): Promise<void> {
        await this.eventHandler.sendKeys(protractor.Key.ENTER, this.getGridCellInputBox(rowNumber, column));
    }

    async enterNewVaueInMultipleGridCells(rowNumber: number, columns: string[], values: string[]): Promise<void> {
        for (let i = 0; i <= columns.length - 1; i++) {
            if (i === values.length - 1) {
                await this.enterNewValueInGridCell(rowNumber, columns[i], values[i], protractor.Key.ENTER);
            } else {
                await this.enterNewValueInGridCell(rowNumber, columns[i], values[i], protractor.Key.TAB);
            }
        }
    }

    //adding, deleteing, selecting row
    async selectRow(rowNumber: number): Promise<void> {
        await this.eventHandler.Click(this.getRequiredRow(rowNumber));
    }

    async doubleClickRow(rowNumber: number): Promise<void> {
        await this.eventHandler.DoubleClick(this.getRequiredRow(rowNumber));
    }

    async addNewRow(values: string[], readOnlyColumns: string[]): Promise<void> {
        await this.eventHandler.Click(this.addButton);
        const keys = Object.keys(this.columns);

        for (let i = 0, colNumber = 0; i <= values.length - 1; i++, colNumber++) {
            if (i === values.length - 1) {
                await this.enterNewValueInGridCell(1, this.columns[keys[colNumber]], values[i], protractor.Key.ENTER);
            } else {
                await this.enterNewValueInGridCell(1, this.columns[keys[colNumber]], values[i], protractor.Key.TAB);
            }
            if (readOnlyColumns.includes(this.columns[keys[colNumber]])) {
                colNumber = colNumber + 1;
            }
        }
    }

    async deleteRow(rowNumber: number): Promise<void> {
        await this.eventHandler.Click(this.getDeleteButton(rowNumber));
    }

    async selectRows(...rowIndexes): Promise<void> {
        for (let i = 1; i <= rowIndexes.length; i++) {
            const allCheckboxes = await this.getAllSelectRowCheckboxes();
            await browser.executeScript('arguments[0].scrollIntoView()', allCheckboxes[rowIndexes[i - 1]]);
            await this.eventHandler.Click(allCheckboxes[rowIndexes[i - 1]]);
        }
    }

    async expandGroups(...requiredHeaderRowText): Promise<void> {
        await this.clickFreespaceRow();

        for (let headerRowTextIndex = 0; headerRowTextIndex <= requiredHeaderRowText.length - 1; headerRowTextIndex++) {
            await new EventHandler().Click(this.getGroupToggleArrow(requiredHeaderRowText[headerRowTextIndex]));
        }

        await browser.sleep(2500);
    }

    async collapseGroups(...requiredHeaderRowText): Promise<void> {
        for (let headerRowTextIndex = 0; headerRowTextIndex <= requiredHeaderRowText.length - 1; headerRowTextIndex++) {
            await new EventHandler().Click(this.getGroupToggleArrow(requiredHeaderRowText[headerRowTextIndex]));
        }
    }

    //validation functions
    async getNumberOfAllDataRows(): Promise<number> {
        return this.getAllDataRowsInGrid().count();
    }

    async getNumberOfAllGroupHeaderRows(): Promise<number> {
        return await this.grid.all(by.className("dx-row dx-column-lines dx-group-row")).count();
    }

    async getValueInGridCell(rowNumber: number, column: string): Promise<string> {
        return await this.getGridCell(rowNumber, column).getText();
    }

    async getAllCellValuesForRow(rowNumber: number): Promise<string[]> {
        await browser.sleep(1000);

        const allCellValues = [];
        const keys = Object.keys(this.columns);
        for (let i = 0; i <= keys.length - 1; i++) {
            await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowNumber, this.columns[keys[i]]));
            const cellValue = await this.getGridCell(rowNumber, this.columns[keys[i]]).getText();
            allCellValues.push(cellValue);
        }
        return allCellValues;
    }

    async getAllCellValuesForTablesWithInput(rowNumber: number): Promise<string[]> {
        await browser.sleep(1000);

        const allCellValues = [];
        const keys = Object.keys(this.columns);
        for (let i = 0; i <= keys.length - 1; i++) {
            await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowNumber, this.columns[keys[i]]));
            const cellValue = await this.getGridCell(rowNumber, this.columns[keys[i]]).getText();
            allCellValues.push(cellValue);
        }
        return allCellValues;
    }

    async getAllCellValuesForGroupedRow(rowNumber: number, groupedByColumn: SummaryGroupByColumns): Promise<string[]> {
        await browser.sleep(1000);

        const allCellValues = [];
        const keys = Object.keys(this.columns);
        for (let i = 0; i <= keys.length - 1; i++) {
            if(this.columns[keys[i]] === groupedByColumn){}
            else{
                await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowNumber, this.columns[keys[i]]));
                const cellValue = await this.getGridCell(rowNumber, this.columns[keys[i]]).getText();
                allCellValues.push(cellValue);
            }
        }
        return allCellValues;
    }

    async getColumnValueForAllRows(column: string): Promise<string[]> {
        const requiredColumnValueForAllRows: string[] = [];
        let noOfAllDataRows = 0;

        noOfAllDataRows = await this.getNumberOfAllDataRows();

        for (let rowNumber = 0; rowNumber <= noOfAllDataRows - 1; rowNumber++) {
            requiredColumnValueForAllRows.push(await this.getGridCell(rowNumber, column).getText());
        }

        return requiredColumnValueForAllRows;
    }

    async getCellValuesForGroupHeaderRow(requiredHeaderRowText): Promise<string[]> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));

        const allColumns = await this.getAllColumnsInGroupHeaderRow(requiredHeaderRowText);
        const columnValues: string[] = [];
        for (let i = 0; i <= allColumns.length - 1; i++) {
            const columnValue = await allColumns[i].getText();
            columnValues.push(columnValue.trim());
        }
        return columnValues;
    }
}

