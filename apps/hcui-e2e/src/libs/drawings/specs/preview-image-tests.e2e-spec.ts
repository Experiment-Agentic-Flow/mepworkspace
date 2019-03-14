import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';
import { browser } from 'protractor';
const dateFormat = require('dateformat');

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimatePage = new EstimatesPage();
    const busyIndicatorPage = new BusyIndicatorPage();
    const estimateName = 'Preview Image Tests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E1.1-rev1 - Trimble WCO.pdf', 'E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - Should display a loading indicator while the preview image is being loaded', ()=> {
        drawingsPage.clickDrawingThumbnail(1);        
        expect(previewImagePopUpPage.isBusyIndicatorDisplayedOnPreviewImagePopUp()).toBe(true); 
        expect(previewImagePopUpPage.isPreviewPopupDisplayed()).toBe(true);
    });

    it('Test 2 - Should display the preview image once loaded', ()=> {
        browserWaitUntilVisibilityOf(previewImagePopUpPage.previewImage,10000)
        expect(previewImagePopUpPage.previewImage.isDisplayed()).toBe(true);
    });

    it('Test 3 - Should display the drawing name as the preview title', ()=> {
        expect(previewImagePopUpPage.getPreviewImageTitle()).toEqual('E4.05 Roof Level Power Plan');
        previewImagePopUpPage.closePreviewImage();
    });
})