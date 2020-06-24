import {by, element } from 'protractor/built'; 
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
 
export class UploadDrawingsPage {
 
    selectFilesButton = element(by.css('input[type=file]'));
    fileUploaderFileName = element(by.className('dx-fileuploader-file-name'));
    fileUploaderFileSize = element(by.className('dx-fileuploader-file-size'));
    fileUploaderFileStatusMessage = element(by.className('dx-fileuploader-file-status-message'));
    drawingName = element.all(by.css('[data-test="drawing-name"]'));    
    drawingScale = element.all(by.css('[data-test="drawing-scale"]'));    
    drawingUploadDateTime = element(by.css('[data-test="drawing-upload-date"]'));
    allDrawingsInTheDrawingList = element(by.id('drawing-list')).all(by.className('dx-item dx-list-item'));
    nextSelectSystemsButton = element(by.id('btnNextSystems'));
    continueWithoutDrawingsLink = element(by.id('no-drawings-systems-link'));
    nextScheduleItemsButton = element(by.id('select-systems-button'));

    static timeout = 60000;
        
    public async uploadFile(filePath : string) : Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.continueWithoutDrawingsLink);

        let path = await require('path');

        let absolutePath = await path.resolve('common_e2e_files/pdfs', filePath);
        
        await this.selectFilesButton.sendKeys(absolutePath);
        
        let timeout2 = 120000; // 2 minutes        
        
        await browserWaitHelper.browserWaitUntilPresenceOf(timeout2, this.drawingUploadDateTime);

    };

    public async getNumberOfDrawingsInTheList() : Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.allDrawingsInTheDrawingList);

        let results = await this.allDrawingsInTheDrawingList.count();

        return results;

    };

    public async getFileUploaderFileName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileName);

        let results = await this.fileUploaderFileName.getText();

        return results;

    };

    public async getFileUploaderFileSize(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileSize);

        let results = await this.fileUploaderFileSize.getText();

        return results;

    };

    public async getFileUploaderFileStatusMessage(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileStatusMessage);

        let results = await this.fileUploaderFileStatusMessage.getText();

        return results;

    };

    public async getDrawingName(rowNumber): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingName);

        let results = await this.drawingName.get(rowNumber).getText();

        return results;

    };

    public async getDrawingScale(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingScale);

        let results = await this.drawingScale.first().getText();

        return results;

    };

    public async getDrawingUploadDateTime(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingUploadDateTime);

        let results = await this.drawingUploadDateTime.getText();

        return results;

    };

    public async clickNextSelectSystemsButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.nextSelectSystemsButton);

        await this.nextSelectSystemsButton.click();

    };

    public async clickContinueWithoutDrawingsLink(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.continueWithoutDrawingsLink);

        await this.continueWithoutDrawingsLink.click();

    };

    public async clickNextScheduleItemsButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.nextScheduleItemsButton);

        await this.nextScheduleItemsButton.click();

    };
     
}; // end UploadDrawingsPage