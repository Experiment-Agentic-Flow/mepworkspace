import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
const dateFormat = require('dateformat');

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimateName = 'Preview Image Tests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        uploadFilesOneByOne('E1.1-rev1 - Trimble WCO.pdf', 'E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display a loading indicator while the preview image is being loaded', ()=> {
        drawingsPage.clickDrawingThumbnail(1);        
        expect(previewImagePopUpPage.previewLoadingIndicator.isDisplayed()).toBe(true);
    });

    it('Should display the preview image once loaded', ()=> {
        browserWaitUntilVisibilityOf(previewImagePopUpPage.previewImage, 5000);
        expect(previewImagePopUpPage.previewImage.isDisplayed()).toBe(true);
    });

    it('Should display the drawing name as the preview title', ()=> {
        expect(previewImagePopUpPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        previewImagePopUpPage.closePreviewImage();
    });
})