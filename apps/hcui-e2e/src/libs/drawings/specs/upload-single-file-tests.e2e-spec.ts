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
        drawingsPage.uploadSingleFile('E1.1-rev1 - Trimble WCO.pdf'); 
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Upload Single File');
    });

    it('ensure that uploaded file details are correct', async ()=> {
        const fileDetails = await drawingsPage.getFileDetails(0);  
        expect(fileDetails.replace(/\n/g,' ')).toMatch('E1.1-rev1 - Trimble WCO.pdf 400 kb Uploaded');  
    });

    it('ensure that drawing list is refreshed and uploaded file details and number of rows displayed are correct', async ()=> {
        const gridText: string[][] = await drawingsPage.getCellValues();
        expect(gridText.length).toBe(1);
        expect(gridText[0][1]).toBe('E1.1-rev1 - Trimble WCO.pdf');               
        expect(gridText[0][4]).toEqual(await drawingsPage.getCurrentDate()); 
    });
})