import { by, element } from 'protractor';
import { MyGlobals } from '../../../../apps/oldtwine-e2e/globals';
import moment = require('moment');
// import { MyGlobals } from 'apps/oldtwine-e2e/globals';

const jsonEstimateLayoutData = require('../testData/estimateLayoutData.json')


export class EstimateLayoutPage {
    estimates = element(by.css(" span[class='text-title']"));
    addButton = element(by.css("mat-icon[class='flexColumnStatic mat-icon add-icon mat-icon-no-color']"));
    estimateOption = element(by.id("bsdropdown-noroute-item-Estimate"));
    headerProjectName = element(by.id("title-header-text"));
    projectInventoryLink = element(by.css("a[class='crumb-title']"));
    nameColumnHeader = element(by.css("#column-header-name > span"));
    lastModifiedColumnHeader = element(by.css("#column-header-modified-by > span"));
    modifiedDateColumnHeader = element(by.css("#column-header-modified-on > span"));
    newEstimatename = element.all(by.css("table[id='estimateTable'] tbody tr td:nth-child(2)"));
    modifiedDateList = element.all(by.css("table[id='estimateTable'] tbody tr td:nth-child(4)"));
    // newEstimatename = element.all(by.css("#estimateTable > tbody > tr.item-name.highlighted > td:nth-child(2)"));

    //Method to verify the UX of Estimate layout table columns
    verifyUXOfEstimateLayoutTableColumn(columnItem, expectedColumnText): void {
        expect(columnItem.isDisplayed()).toBeTruthy();
        expect(columnItem.getText()).toBe(expectedColumnText);
    }

    //Method to verify the UI components of Estimate layout table
    estimateLayoutTableComponents(): void {
        this.verifyUXOfEstimateLayoutTableColumn(this.nameColumnHeader, jsonEstimateLayoutData.titles.nameColumnHeader);
        this.verifyUXOfEstimateLayoutTableColumn(this.lastModifiedColumnHeader, jsonEstimateLayoutData.titles.lastModifiedColumnHeader);
        this.verifyUXOfEstimateLayoutTableColumn(this.modifiedDateColumnHeader, jsonEstimateLayoutData.titles.modifiedDateColumnHeader);
    }
}