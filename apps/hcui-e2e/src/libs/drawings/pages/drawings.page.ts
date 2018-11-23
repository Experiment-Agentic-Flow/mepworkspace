import{browser, by, element, ElementFinder, promise} from 'protractor';
import { BrowserWaitHelperUtil } from '../utils/browser-wait-helper.util';
const path = require('path');

export class DrawingsPage{
    dataTable = browser.element(by.xpath('//*[@id="gridContainer"]/div/div[5]/div/table/tbody'));
    columns = this.dataTable.all(by.tagName("td"));
    presentationDataTable : ElementFinder = browser.element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated dx-scrollable-customizable-scrollbars')).element(by.tagName('tbody'));
    presentationDataTablePreviewImage = browser.element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap dx-scrollable dx-visibility-change-handler dx-scrollable-both dx-scrollable-simulated dx-scrollable-customizable-scrollbars')).element(by.tagName('tbody'));
    rows = this.presentationDataTable.all(by.tagName('tr'));
    uploadedFileDetailForAllFiles = browser.element(by.xpath('//div[@class="dx-fileuploader-files-container"]'));
    uploadedFileDetails = this.uploadedFileDetailForAllFiles.all(by.xpath('//div[@class="dx-fileuploader-file-container"]'));
    sortingDownArrow = browser.element(by.className('dx-sort dx-sort-down'));
    sortingUpArrow = browser.element(by.className('dx-sort dx-sort-up'));
    editIconLink = browser.element(by.className('dx-link dx-link-edit dx-icon-edit'));
    saveButtonOnEditPopUp = browser.element(by.className('dx-button-text'));
    nextSelectSystemsButton = browser.element(by.id('btnSelectSystems'));
    previewPopup = browser.element(by.id('preview-popup'));
    previewLoading = browser.element(by.id('preview-loading'));
    previewImageThumbnail = browser.element(by.id('thumbnail-image'));
    previewImage = browser.element(by.id('preview-image'));
    previewImageCloseButton = browser.element(by.className('dx-item dx-toolbar-item dx-toolbar-button'));

    getPreviewImageTitle(): any {
        return this.previewPopup.getAttribute('ng-reflect-title');
    }
    
    checkIfButtonIsClickable(): any {
        return this.nextSelectSystemsButton.click().then(()=>{
            return true;
        },()=>{
            return false;
        }
        )
    }

    clickPreviewImage(row): any {
        this.presentationDataTable.all(by.tagName('tr')).then((allRows)=>{
            const previewImageRow = allRows[row];
            previewImageRow.all(by.tagName('td')).then((allColumns)=>{
                allColumns[0].click();
                const browserWaitHelperUtil = new BrowserWaitHelperUtil();
                browserWaitHelperUtil.browserWaitUntilInvisibilityOf(this.previewLoading,100000);
            })                
        });
    }

    closePreviewImage(): any {
        this.previewImageCloseButton.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilInvisibilityOf(this.previewPopup,100000);
    }

    getDrawingPageUrl() : any {
        return browser.getCurrentUrl();
    }

    uploadMultipleFiles(...fileNames){
        fileNames.forEach((fileName)=>{
            this.uploadSingleFile(fileName);
        });
    }

    uploadSingleFile(fileName) : any {
        const pathToDrawings = '../../../../test-data/pdf-drawings/';
        const fileToUpload = pathToDrawings + fileName;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        element(by.css('input[type="file"]')).sendKeys(absolutePath);

        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.presentationDataTable.all(by.tagName('tr')).filter(elementFinder => elementFinder.isDisplayed()).last(),250000);     
    }

    async getCurrentDate() {
        const dateFormat = require('dateformat');
        const now = new Date();
        const currentDate = dateFormat(now, "yyyy/mm/dd HH:MM"); 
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
        this.columns.get(1).click();
        this.columns.get(1).click();
        this.columns.get(1).click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.sortingUpArrow,100000);
    }

    displayColumnsInDescendingOrder() : any {
        this.columns.get(1).click();
        this.columns.get(1).click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.sortingDownArrow,100000); 
    }

    clickEditIconLink() : any {
        this.editIconLink.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(this.saveButtonOnEditPopUp,1000000);
    }
}

