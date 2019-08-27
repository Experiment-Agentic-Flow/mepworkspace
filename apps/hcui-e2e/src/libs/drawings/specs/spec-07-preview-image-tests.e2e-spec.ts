import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';
import { BusyIndicatorPage } from '../../common/pages/busy-indicator.page';

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimateName = generateUniqueName('Preview Image Tests');

    beforeAll(async (done)=>{   
        await browser.waitForAngularEnabled(false);           
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('E3.03 Level 3 Lighting Plan.pdf');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - Should display a loading indicator while the preview image is being loaded', async ()=> {
        const busyIndicator = new BusyIndicatorPage();
        
        drawingsPage.clickDrawingThumbnail(0); 
        await previewImagePopUpPage.hasPageLoaded();
        expect(busyIndicator.isBusy()).toBe(true); 
    });

    it('Test 2 - Should display the preview image once loaded', async ()=> {
        await browserWaitUntilVisibilityOf(previewImagePopUpPage.previewImage,10000)
        expect(previewImagePopUpPage.previewImage.isDisplayed()).toBe(true);
    });
})