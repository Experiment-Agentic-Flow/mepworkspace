import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util';
import { browser } from 'protractor';

describe('Preview Image and', ()=>{
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage(); 
    const navigationHelperUtil = new NavigationHelperUtil();    

    beforeAll(()=>{              
        navigationHelperUtil.logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage();
        createViewDeleteEstimatesHelperUtil.createEstimateFromEstimatesPage('Preview Image Tests');
        drawingsPage.uploadMultipleFiles('E1.1-rev1 - Trimble WCO.pdf','E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Preview Image Tests');
    });

    it('ensure that drawing is displayed when clicked on thumbnail', ()=> {
        browser.sleep(1000); 
        drawingsPage.clickPreviewImage(1);
        expect(drawingsPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.closePreviewImage();
    });
})