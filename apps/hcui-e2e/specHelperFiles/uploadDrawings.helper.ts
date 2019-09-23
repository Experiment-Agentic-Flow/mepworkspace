import { browser } from 'protractor/built'; 
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';



 
export class UploadDrawingsHelper {
    
    

    public async uploadSingleFileDrawingName(): Promise<any> {

        //let uploadDrawingsPage = await new UploadDrawingsPage();
        const uploadDrawingsPage = new UploadDrawingsPage();
        let drawingName = 'AutoCountDrawingPDF.pdf';        

        await uploadDrawingsPage.uploadFile(drawingName);

    };

    public  async verifyUploadSingleFileDrawingName(): Promise<any> {

        //let uploadDrawingsPage = new UploadDrawingsPage();
        const uploadDrawingsPage = new UploadDrawingsPage();
        let rowNumber = 0;
                
        return  await uploadDrawingsPage.getDrawingName(rowNumber);

    };
 
}; // end UploadDrawingsHelper