import { browser } from 'protractor/built'; 
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';



 
export class UploadDrawingsHelper {
    
    

    public async uploadSingleFileDrawingName(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        let drawingName = 'AutoCountDrawingPDF.pdf';        

        await uploadDrawingsPage.uploadFile(drawingName);

    };

    public  async verifyUploadSingleFileDrawingName(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        let rowNumber = 0;

        let result = await uploadDrawingsPage.getDrawingName(rowNumber);
                
        return result;

    };
 
}; // end UploadDrawingsHelper