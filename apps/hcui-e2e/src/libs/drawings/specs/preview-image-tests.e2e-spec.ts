import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';

describe('Preview image tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const estimateName = 'Preview Image Tests';

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadFilesOneByOne('E1.1-rev1 - Trimble WCO.pdf','E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that drawing is displayed when clicked on thumbnail', ()=> {
        drawingsPage.clickPreviewImage(1);
        expect(drawingsPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.closePreviewImage();
    });
})