import{browser, by, element, ElementFinder, promise} from 'protractor';
import { forEach } from '@angular/router/src/utils/collection';
import { BrowserWaitHelperUtil } from '../utils/browser-wait-helper.util';
import { WSAETIMEDOUT } from 'constants';
const path = require('path');

export class DrawingsPage{
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"));
    presentationDataTable : ElementFinder = browser.element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated dx-scrollable-customizable-scrollbars')).element(by.tagName('tbody'));
    rows = this.presentationDataTable.all(by.tagName("tr"));
    pageHeader = browser.element(by.className('dx-fileuploader-input-container'));
    uploadedFileDetailForAllFiles = browser.element(by.xpath('//div[@class="dx-fileuploader-files-container"]'));
    uploadedFileDetails = this.uploadedFileDetailForAllFiles.all(by.xpath('//div[@class="dx-fileuploader-file-container"]'));
    sortingDownArrow = browser.element(by.className('dx-sort dx-sort-down'));
    sortingUpArrow = browser.element(by.className('dx-sort dx-sort-up'));
    editIconLink = browser.element(by.className('dx-link dx-link-edit dx-icon-edit'));
    saveButtonOnEditPopUp = browser.element(by.className('dx-button-text'));
    nextSelectSystemsLinkClass = browser.element(by.xpath('/html/body/div/mep-root/div[2]/mep-drawing/div/div/div/div/div/div[4]/div'));
    nextSelectSystemsLink = browser.element(by.xpath('/html/body/div/mep-root/div[2]/mep-drawing/div/div/div/div/div/div[4]/div/a'));

    getClass() : any {
        return this.nextSelectSystemsLink.getAttribute('class');
    }

    getNextSelectSystemsButton() : any {
        const button = this.nextSelectSystemsLink.getAttribute('class').then((buttonClass)=>{
            return browser.element(by.className(''+buttonClass));
        })
        return button;
    }

    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }

    uploadSingleFile(fileName) : any {
        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const fileToUpload = pathToDrawings + fileName;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);

        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.presentationDataTable.all(by.tagName('tr')).filter(elementFinder => elementFinder.isDisplayed()).last(),250000);     
    }

    uploadMultipleFiles(fileName1, fileName2): any {
        this.uploadSingleFile(fileName1);
        this.uploadSingleFile(fileName2);
        /*const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const fileToUpload = pathToDrawings + fileName2;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);
        
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.presentationDataTable.all(by.tagName('tr')).filter(elementFinder => elementFinder.isDisplayed()).last(),250000);     */
    }

    async getCurrentDate() {
        const dateFormat = require('dateformat');
        const now = new Date();
        const currentDate = dateFormat(now, "yyyy/mm/dd"); 
        return currentDate;
    }

    async getFileDetails(fileNumber) {        
        return await this.uploadedFileDetails.get(fileNumber).getText();
    }

    async getVisibleRowsCount() {
        return await this.presentationDataTable.all(by.tagName('tr')).filter(elementFinder => elementFinder.isDisplayed()).count();
    }

    async getCellValues(): Promise<string[][]> {
        const rows: string[][] = [];
        const rowFinders: ElementFinder[] = await this.presentationDataTable
            .all(by.tagName('tr'))
            .filter(elementFinder => elementFinder.isDisplayed());

        for(let i = 0; i < rowFinders.length; i++) {
            const cellFinders: ElementFinder[] = await rowFinders[i].all(by.tagName('td'));
            const cellTexts: string[] = [];
            for(let j = 0; j < cellFinders.length; j++) {
                cellTexts.push(await cellFinders[j].getText());
            }
            rows.push(cellTexts);
        }

        return rows;
    }

    displayColumnsInAscendingOrder() : any {
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();

        this.columns.get(1).click();
        this.columns.get(1).click();
        this.columns.get(1).click();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.sortingUpArrow,100000);
    }

    displayColumnsInDescendingOrder() : any {
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();

        this.columns.get(1).click();
        this.columns.get(1).click();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.sortingDownArrow,100000); 
    }

    clickEditIconLink() : any {
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();

        this.editIconLink.click();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.saveButtonOnEditPopUp,1000000);
    }
}

