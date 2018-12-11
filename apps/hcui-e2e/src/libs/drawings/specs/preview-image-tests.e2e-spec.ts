import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Preview Image Tests');
        drawingsPage.uploadFilesOneByOne('E1.1-rev1 - Trimble WCO.pdf','E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates('Preview Image Tests');
    });

    it('ensure that drawing is displayed when clicked on thumbnail', ()=> {
        drawingsPage.clickPreviewImage(1);
        expect(drawingsPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.closePreviewImage();
    });
})