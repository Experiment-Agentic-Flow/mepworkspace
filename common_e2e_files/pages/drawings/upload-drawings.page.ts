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


    
    
    public uploadFile(filePath : string) : any {

        let path = require('path');

        let absolutePath = path.resolve('common_e2e_files/pdfs', filePath);
        
        this.selectFilesButton.sendKeys(absolutePath);        

        let browserWaitHelper = new BrowserWaitHelper();
        
        let timeout2 = 120000; // 2 minutes        
        
        browserWaitHelper.browserWaitUntilPresenceOf(timeout2, this.drawingUploadDateTime);

    };

    public getNumberOfDrawingsInTheList() : any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.allDrawingsInTheDrawingList);

        return this.allDrawingsInTheDrawingList.count();

    };

    public getFileUploaderFileName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileName);

        return this.fileUploaderFileName.getText();

    };

    public getFileUploaderFileSize(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileSize);

        return this.fileUploaderFileSize.getText();

    };

    public getFileUploaderFileStatusMessage(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.fileUploaderFileStatusMessage);

        return this.fileUploaderFileStatusMessage.getText();

    };

    public getDrawingName(rowNumber): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingName);

        return this.drawingName.get(rowNumber).getText();

    };

    public getDrawingScale(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingScale);

        return this.drawingScale.first().getText();

    };

    public getDrawingUploadDateTime(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(UploadDrawingsPage.timeout, this.drawingUploadDateTime);

        return this.drawingUploadDateTime.getText();

    };

    public clickNextSelectSystemsButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.nextSelectSystemsButton);

        this.nextSelectSystemsButton.click();

    };

    public clickContinueWithoutDrawingsLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilVisibilityOf(UploadDrawingsPage.timeout, this.continueWithoutDrawingsLink);

        this.continueWithoutDrawingsLink.click();

    };
    
     
}; // end UploadDrawingsPage