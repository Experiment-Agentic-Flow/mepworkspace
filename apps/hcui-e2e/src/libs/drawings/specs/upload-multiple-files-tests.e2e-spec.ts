
import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'

describe('Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{        
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Upload Multiple Files');
        drawingsPage.uploadMultipleFiles(2,"E3.03 Level 3 Lighting Plan.pdf", "E3.04 Level 4 Lighting Plan.pdf");
    })

    afterAll(() => {
        deleteEstimates('Upload Multiple Files');
    });

    it('ensure that correct number of rows are displayed', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    }) 

})