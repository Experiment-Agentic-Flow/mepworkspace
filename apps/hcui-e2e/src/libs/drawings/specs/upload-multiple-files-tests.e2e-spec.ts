
import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util'

describe('Upload multiple files and', ()=>{
    const navigationHelperUtil = new NavigationHelperUtil();
    const drawingsPage = new DrawingsPage();
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil(); 

    beforeAll(()=>{        
        navigationHelperUtil.logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage();
        createViewDeleteEstimatesHelperUtil.createEstimateFromEstimatesPage('Upload Multiple Files');
        drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E1.1-rev1 - Trimble WCO.pdf');
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();  
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Multiple Files');
    });

    it('ensure that uploaded file appears in the data list and file details are correct', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        
        expect(drawingsPage.getDrawingName(0)).toMatch('E1.1 - Trimble WCO');
       /* drawingsPage.verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })*/
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(drawingsPage.getCurrentDate());        
        expect(drawingsPage.getDrawingScale(0)).toMatch("Not set");

        expect(drawingsPage.getDrawingName(1)).toMatch('E1.1-rev1 - Trimble WCO');
        /*drawingsPage.verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })*/
        expect(drawingsPage.getDrawingUploadDate(1)).toEqual(drawingsPage.getCurrentDate());
        expect(drawingsPage.getDrawingScale(1)).toMatch("Not set");
    })

})