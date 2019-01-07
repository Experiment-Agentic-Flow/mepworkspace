import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
const dateFormat = require('dateformat');

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const estimateName = 'Preview Image Tests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadFilesOneByOne('E1.1-rev1 - Trimble WCO.pdf', 'E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display a loading indicator while the preview image is being loaded', ()=> {
        drawingsPage.clickDrawingThumbnail(1);        
        expect(drawingsPage.previewLoadingIndicator.isDisplayed()).toBe(true);
    });

    it('Should display the preview image once loaded', ()=> {
        browserWaitUntilVisibilityOf(drawingsPage.previewImage, 5000);
        expect(drawingsPage.previewImage.isDisplayed()).toBe(true);
    });

    it('Should display the drawing name as the preview title', ()=> {
        expect(drawingsPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.closePreviewImage();
    });
})