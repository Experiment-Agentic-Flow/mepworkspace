import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const estimateName = 'Preview Image Tests';

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadFilesOneByOne('E1.1-rev1 - Trimble WCO.pdf', 'E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display a loading indicator while the preview image is being loaded', async ()=> {
        await drawingsPage.clickPreviewImage(1);
        
        browserWaitUntilVisibilityOf(drawingsPage.previewLoadingIndicator, 500);
        //expect(drawingsPage.previewLoading.isDisplayed()).toBeTruthy();
    });

    it('Should display the preview image once loaded', ()=> {
        browserWaitUntilVisibilityOf(drawingsPage.previewImage, 2000)
        //expect(drawingsPage.previewImage.isDisplayed()).toBeTruthy();
    });

    it('Should display the drawing name as the preview title', ()=> {
        expect(drawingsPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.closePreviewImage();
    });
})