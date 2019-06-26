import { browser } from 'protractor/built'; 
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';



 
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
 
}; // end UploadDrawingsHelper