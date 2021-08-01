
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ToastMessagePage } from '../../page-models/toastMessage.page';

export class AnnotationDeleteHelper {

    public async deleteAnnotationByShiftDelete(xCoord, yCoord): Promise<any> {

        const annotationHelper = new AnnotationHelper();

        await annotationHelper.deleteAnnotationWithShiftDelete(xCoord, yCoord);

    };

    public async deleteAnnotationByDelete(xCoord, yCoord): Promise<any> {

        const annotationHelper = new AnnotationHelper();

        await annotationHelper.deleteAnnotationWithDeleteKey(xCoord, yCoord);

    };
    
    private async verifyGreenToaster(): Promise<any> {

        const toastMessagePage = new ToastMessagePage();

        return await toastMessagePage.greenToasterVerified();

    };
             
    public async verifyDeleteDimensionByShiftDeleteVerifyGreenToaster(): Promise<any> {

        return await this.verifyGreenToaster();
            
    };

};