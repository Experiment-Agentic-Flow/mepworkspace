import { ElementArrayFinder, ElementFinder } from 'protractor/built/element'; 
import { browser, by, element, $, $$ } from 'protractor/built'; 
import { BrowserWaitHelper } from '../../../common_e2e_files/utils/browserWaitHelper.util';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';


 
export class UploadDrawingsHelper {
    
    

    public uploadSingleFileDrawingName(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let drawingName = 'AutoCountDrawingPDF.pdf';        

        uploadDrawingsPage.uploadFile(drawingName);

    };

    public verifyUploadSingleFileDrawingName(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let rowNumber = 0;
                
        return uploadDrawingsPage.getDrawingName(rowNumber);

    };

    public uploadOnePageDrawing(): any {

        let drawingsPage = new DrawingsPage();

        let drawingName = 'singlePagePDF.pdf';

        drawingsPage.uploadFile(drawingName);

        // setting the timeout to 60 seconds to wait for the drawing to be uploaded
        //let timeout = 60000;
        let timeout = 600000; // 10 minutes

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilInvisibilityOf(timeout, drawingsPage.uploadLabel.first());

    };

    public verifyUploadOnePageDrawing(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        let drawingsPage = new DrawingsPage();

        let timeout = 5000;

        browserWaitHelper.browserWaitUntilPresenceOf(timeout, drawingsPage.onePageDrawingNameUploaded);

        return drawingsPage.onePageDrawingNameUploaded.getText();

    };
 
}; // end UploadDrawingsHelper