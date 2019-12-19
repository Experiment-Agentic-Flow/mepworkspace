import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec05 - Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimateName = generateUniqueName('Preview Image Tests');

    beforeAll(async (done)=>{   
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('E3.03 Level 3 Lighting Plan.pdf');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 Should display the preview image once loaded', async ()=> {
        await drawingsPage.clickDrawingThumbnail(0); 
        await previewImagePopUpPage.hasPageLoaded();
        await browserWaitUntilVisibilityOf(previewImagePopUpPage.previewImage,10000)
        expect(await previewImagePopUpPage.isPreviewImageDisplayed()).toBe(true);
    });
})