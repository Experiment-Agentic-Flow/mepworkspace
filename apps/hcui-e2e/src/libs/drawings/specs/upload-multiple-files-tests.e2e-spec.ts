
import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn, navigateToEstimatesPage } from '../utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { getCurrentDate } from '../utils/date-time-helper.util';

describe('Upload multiple files and', ()=>{
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{        
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Upload Multiple Files');
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E1.1-rev1 - Trimble WCO.pdf');
    })

    afterAll(() => {
        deleteEstimates('Upload Multiple Files');
    });

    it('ensure that correct number of rows are displayed', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    })

    it('ensure that uploaded files appear in the data list and file names are correct', ()=> {
        expect(drawingsPage.getDrawingName(0)).toMatch('E1.1 - Trimble WCO');
        expect(drawingsPage.getDrawingName(1)).toMatch('E1.1-rev1 - Trimble WCO');
    })

    it('ensure that uploaded files appear in the data list and scale and uploaded date and time are correct', ()=> {
        drawingsPage.verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(getCurrentDate());        
        expect(drawingsPage.getDrawingScale(0)).toMatch("Not set");

        drawingsPage.verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })
        expect(drawingsPage.getDrawingUploadDate(1)).toEqual(getCurrentDate());
        expect(drawingsPage.getDrawingScale(1)).toMatch("Not set");
    })
})