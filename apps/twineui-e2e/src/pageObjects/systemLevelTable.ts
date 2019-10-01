import { element, by } from 'protractor';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';

const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const common = new Common();

export class SystemLevelTables {
    systemLevelTableHeader = element(by.id("system-level-tables-title-bar"));
    newTableButton = element(by.id("system-new-tableButton"));
    newTableDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    newTableDropDownListItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    systemTableScrollBar = element(by.css("div[class='scroll-box']"));
    nameColumn = element(by.id("name"));
    ownerColumn = element(by.id("owner"));
    lastModifiedColumn = element(by.id("last modified"));
    statusColumn = element(by.id("status"));
    systemLevelTableRows = element.all(by.css("div[class='scroll-box'] div[class='align-items-center'] div[class='col-4']"));
    costTypesRowHeader = element(by.id("Cost Types"));
    costTypeTableSubmenu = element.all(by.css("div[class='col-4 name']")).first();
    wbsTableSubmenu = element.all(by.id("table-name-wbs"));
    wBSRowHeader = element(by.id("Work Breakdown Structures (WBS)"));
    unitsRowHeader = element(by.id("Units"));
    formulasRowHeader = element(by.id("not-in-scope-Formulas"));
    laborDefinationAndRatesRowHeader = element(by.id("not-in-scope-Labor Definition and Rates"));
    equipmentDefinitionAndRatesRowHeader = element(by.id("not-in-scope-Equipment Definition and Rates"));
    markupsTaxesAndBondsRowHeader = element(by.id("not-in-scope-Markups,Taxes and Bonds"));
    subsAndSuppliersRatesRowHeader = element(by.id("not-in-scope-Subs and Suppliers Rates"));
    expandCollapseIcon = element.all(by.css("div[id='grid-icon-buttonSvg'] div i"))
    wbsTableNames = element.all(by.id("table-name-wbs"));
    wbsStatus = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-2 status']"));
    wbsLastModified = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-3 date'] span"));
    wbsOwner = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-2 owner']"));
    wbsRowsSystemLevelTable = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='row menuItems'] div[class='col-4 name']:nth-child(1)"));
    wbsMoreButton = element.all(by.css("div[class='align-items-center']:nth-child(2) div[class='col-1 more-menu']"));

    //Method to verify the UX of system level table rows
    verifyUXOfSystemLevelTableRow(rowItem, rowItemIcon, expectedRowText): void {
        rowItem.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedRowText);
            expect(rowItemIcon.isDisplayed()).toBeTruthy();
        })
    }

    //Method to verify the UX of system level table columns
    verifyUXOfSystemLevelTableColumn(columnItem, expectedColumnText): void {
        columnItem.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedColumnText);
        })
    }

    //Method to verify disabled table group headers
    verifyDisabledTableGroupHeaders(groupHeader, opacityValue): void {
        groupHeader.getCssValue("opacity").then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(opacityValue);
        })
    }

    //Method to verify the UI components of system level table
    verifyTheUXOfsystemLevelTableComponents(): void {
        this.verifyUXOfSystemLevelTableColumn(this.systemLevelTableHeader, jsonSystemLevelTable.systemLevelTableComponents.SLTSectionHeader);
        this.verifyUXOfSystemLevelTableColumn(this.nameColumn, jsonSystemLevelTable.systemLevelTableComponents.columnName);
        this.verifyUXOfSystemLevelTableColumn(this.ownerColumn, jsonSystemLevelTable.systemLevelTableComponents.columnOwner);
        this.verifyUXOfSystemLevelTableColumn(this.lastModifiedColumn, jsonSystemLevelTable.systemLevelTableComponents.columnModified);
        this.verifyUXOfSystemLevelTableColumn(this.statusColumn, jsonSystemLevelTable.systemLevelTableComponents.columnStatus);
        this.verifyUXOfSystemLevelTableRow(this.costTypesRowHeader, this.expandCollapseIcon.first(), jsonSystemLevelTable.systemLevelTableComponents.costTypesText);
        this.verifyUXOfSystemLevelTableRow(this.wBSRowHeader, this.expandCollapseIcon.get(1), jsonSystemLevelTable.systemLevelTableComponents.wBSText);
        this.verifyUXOfSystemLevelTableRow(this.unitsRowHeader, this.expandCollapseIcon.get(2), jsonSystemLevelTable.systemLevelTableComponents.unitsText);
    }

    //Method to make sure that the option is disabled and grayed out
    ensureOptionIsDisabled(listItems): void {
        this.newTableButton.click().then(() => {
            expect(listItems.getAttribute("ng-reflect-ng-class")).toBe("disabled");
            common.retrieveColor(listItems, "color", jsonSystemLevelTable.colourCodeRgb.greyedOutListItem, jsonSystemLevelTable.colourCodeRgba.greyedOutListItem);
            expect(listItems.getCssValue("cursor")).toBe(jsonSystemLevelTable.cssAttributeValue.cursor);
        }).then(() => {
            this.newTableButton.click();
        })
    }

    //Method to retrieve string
    retrieveString(ele, expectedString): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toContain(expectedString);
        })
    }

     //Method to retrive list of WBS tables displayed under WBS section of system level tables
     async retrieveListOfAvailableWBSTables(): Promise<any> {
        const arr = [];
        await this.wbsTableNames.each((wbsTableName) => {
            common.mouseMove(wbsTableName);
            wbsTableName.getText().then((name) => {
                const wbsNames = name.toUpperCase();
                arr.push(wbsNames);
                MyGlobals.availableWBSTablesList = arr.sort();
            })
        })
        return MyGlobals.availableWBSTablesList;
    }
}