import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util';

describe('Upload single file and', ()=>{
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage(); 
    const navigationHelperUtil = new NavigationHelperUtil();    

    beforeAll(()=>{              
        navigationHelperUtil.logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage();
        createViewDeleteEstimatesHelperUtil.createEstimateFromEstimatesPage('Upload Single File');
        drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan.pdf'); 
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Single File');
    });

    it('ensure that uploaded file appears in the data list and file details are correct', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
        expect(drawingsPage.getDrawingName(0)).toMatch('E4.05 Roof Level Power Plan');
        /*drawingsPage.verifyUploadTime(0).then((result)=>{
            expect(result).toBe(true);
        })*/
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(drawingsPage.getCurrentDate());        
        expect(drawingsPage.getDrawingScale(0)).toMatch("Not set");
    });
})