import { browser } from 'protractor/built'; 
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';



 
export class UploadDrawingsHelper {
    
    

    public async uploadSingleFileDrawingName(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        let drawingName = 'AutoCountDrawingPDF.pdf';        

        await uploadDrawingsPage.uploadFile(drawingName);
        await browser.sleep(5000);

    };

    public  async verifyUploadSingleFileDrawingName(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        let rowNumber = 0;
                
        return  await uploadDrawingsPage.getDrawingName(rowNumber);

    };
 
}; // end UploadDrawingsHelper