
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

    it('ensure that uploaded file details are correct', async ()=> {
        const fileDetails = await drawingsPage.getFileDetails(0);
        expect(fileDetails.replace(/\n/g,' ')).toMatch('E1.1 - Trimble WCO.pdf 410 kb Uploaded'); 
    })

    it('ensure that drawing list is refreshed and number of rows displayed and uploaded files details are correct', async () => {
        const gridText: string[][] = await drawingsPage.getCellValues();
        expect(gridText.length).toBe(2);
        expect(gridText[0][1]).toBe('E1.1 - Trimble WCO.pdf');                
        expect(gridText[0][4]).toEqual(await drawingsPage.getCurrentDate());
        expect(gridText[1][1]).toBe('E1.1-rev1 - Trimble WCO.pdf');
        expect(gridText[1][4]).toEqual(await drawingsPage.getCurrentDate());
    }) 
})