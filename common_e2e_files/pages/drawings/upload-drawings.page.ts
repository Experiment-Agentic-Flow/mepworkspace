import {ElementArrayFinder, ElementFinder} from 'protractor/built/element'; 
import {browser, by, element, $, $$} from 'protractor/built'; 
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
    nextSelectSystemsButton = element(by.id('select-systems-button'));
    //continueWithoutDrawingsLink = element(by.id('systems-link')); // stage
    continueWithoutDrawingsLink = element(by.id('no-drawings-systems-link')); // dev


    

    static timeout = 10000;


    
    
    public async uploadFile(filePath : string) : Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.continueWithoutDrawingsLink);

        let path = await require('path');

        let absolutePath = await path.resolve('common_e2e_files/pdfs', filePath);
        
        await this.selectFilesButton.sendKeys(absolutePath);
        
        let timeout2 = 120000; // 2 minutes        
        
        await browserWaitHelper.browserWaitUntilPresenceOf(timeout2, this.drawingUploadDateTime);

    };

    public async getNumberOfDrawingsInTheList() : Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.allDrawingsInTheDrawingList);

        return await this.allDrawingsInTheDrawingList.count();

    };

    public async getFileUploaderFileName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileName);

        return await this.fileUploaderFileName.getText();

    };

    public async getFileUploaderFileSize(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileSize);

        return await this.fileUploaderFileSize.getText();

    };

    public async getFileUploaderFileStatusMessage(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileStatusMessage);

        return await this.fileUploaderFileStatusMessage.getText();

    };

    public async getDrawingName(rowNumber): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingName);

        return await this.drawingName.get(rowNumber).getText();

    };

    public async getDrawingScale(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingScale);

        return await this.drawingScale.first().getText();

    };

    public async getDrawingUploadDateTime(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingUploadDateTime);

        return await this.drawingUploadDateTime.getText();

    };

    public async clickNextSelectSystemsButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.nextSelectSystemsButton);

        await this.nextSelectSystemsButton.click();

    };

    public async clickContinueWithoutDrawingsLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.continueWithoutDrawingsLink);

        await this.continueWithoutDrawingsLink.click();

    };
    
     
}; // end UploadDrawingsPage