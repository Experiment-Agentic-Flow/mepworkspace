import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn, navigateToEstimatesPage } from '../utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util';
import { getCurrentDate } from '../utils/date-time-helper.util';

describe('Upload single file and', ()=>{
    const drawingsPage = new DrawingsPage(); 

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Upload Single File');
        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan.pdf'); 
    })

    afterAll(() => {
        navigateToEstimatesPage();        
        deleteEstimates('Upload Single File');
    });

    it('ensure that uploaded file appears in the data list and file details are correct', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
        expect(drawingsPage.getDrawingName(0)).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(getCurrentDate());        
        expect(drawingsPage.getDrawingScale(0)).toMatch("Not set");
    });
})