import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';

describe('Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimateName = 'Upload Multiple Files';

    beforeAll(()=>{        
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadMultipleFiles(2,'E3.03 Level 3 Lighting Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that correct number of rows are displayed', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    }) 

})