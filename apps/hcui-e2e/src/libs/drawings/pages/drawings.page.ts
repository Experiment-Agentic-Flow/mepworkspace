<<<<<<< HEAD
import{browser, by, element, ElementFinder, promise} from 'protractor';
import { forEach } from '@angular/router/src/utils/collection';
import { BrowserWaitHelperUtil } from '../utils/browser-wait-helper.util';
import { WSAETIMEDOUT } from 'constants';
const path = require('path');
=======
import{browser, by} from 'protractor';
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c

export class DrawingsPage{
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"));
<<<<<<< HEAD
    presentationDataTable: ElementFinder = browser.element(by.css('#gridContainer > div > div.dx-datagrid-rowsview.dx-datagrid-nowrap > div > table > tbody'));
    rows = this.presentationDataTable.all(by.tagName("tr"));
    pageHeader = browser.element(by.className('dx-fileuploader-input-container'));
    uploadedFileDetails = browser.element(by.css('body > div > mep-root > div.h-100 > mep-drawing > mep-file-upload > dx-file-uploader > div > div > div > div.dx-fileuploader-files-container'));
    sortingDownArrow = browser.element(by.className('dx-sort dx-sort-down'));
    sortingUpArrow = browser.element(by.className('dx-sort dx-sort-up'));
    editIconLink = browser.element(by.className('dx-link dx-link-edit dx-icon-edit'));
    saveButtonOnEditPopUp = browser.element(by.className('dx-button-text'));

=======
    browseFilesButton = browser.element(by.css('body > div > mep-root > div.h-100 > mep-drawing > mep-file-upload > dx-file-uploader > div > div > div > div.dx-fileuploader-input-wrapper > div.dx-fileuploader-button.dx-button.dx-button-normal.dx-widget.dx-button-has-text'));
    pageHeader = browser.element(by.className('dx-fileuploader-input-container'));
   
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }

<<<<<<< HEAD
    uploadSingleFile(fileName) : any {
        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const fileToUpload = pathToDrawings + fileName;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);

        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const timeout = 120000;
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.rows.first(),timeout);
    }

    uploadMultipleFiles(fileName1, fileName2): any {
        this.uploadSingleFile(fileName1);
        
        browser.sleep(2000);

        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const fileToUpload = pathToDrawings + fileName2;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);

        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const timeout = 250000;  
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.presentationDataTable.all(by.tagName('tr')).filter(elementFinder => elementFinder.isDisplayed()).last(),timeout);     
    }

    async getCurrentDate() {
        const dateFormat = require('dateformat');
        const now = new Date();
        const currentDate = dateFormat(now, "yyyy/mm/dd"); 
        return currentDate;
    }

    async getFileDetails() {
        return await this.uploadedFileDetails.getText();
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
        this.columns.get(1).click();
        this.columns.get(1).click();
        this.columns.get(1).click();
        browser.sleep(500); 
    }

    displayColumnsInDescendingOrder() : any {
        this.columns.get(1).click();
        this.columns.get(1).click();
        browser.sleep(500); 
    }

    clickEditIconLink() : any {
        this.editIconLink.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const timeout = 250000;
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.saveButtonOnEditPopUp,timeout);
=======
    clickBrowseFiles(): any {
        this.browseFilesButton.click();
>>>>>>> 4533cff11710f53d30685de997f9af61c8a9a70c
    }
}

