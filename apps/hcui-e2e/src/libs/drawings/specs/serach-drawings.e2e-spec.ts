import { DrawingsPage } from '../pages/drawings.page';
import { NavigationHelperUtil } from '../utils/navigation-helper.util';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util';

describe('Search drawings and', ()=>{
    const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
    const drawingsPage = new DrawingsPage(); 
    const navigationHelperUtil = new NavigationHelperUtil();    

    beforeAll(()=>{              
        navigationHelperUtil.logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage();
        createViewDeleteEstimatesHelperUtil.createEstimateFromEstimatesPage('Search drawings tests');
        drawingsPage.uploadMultipleFiles('E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        navigationHelperUtil.navigateToEstimatePage();        
        createViewDeleteEstimatesHelperUtil.deleteEstimate('Search drawings tests');
    });

    it('ensure that real time filter is applied', ()=> {
        drawingsPage.enterTextInSearchBox('NO','E3');
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(4);
        })        
        expect(drawingsPage.checkIfRowIsDisplayed(0)).toBe(true);
        expect(drawingsPage.checkIfRowIsDisplayed(1)).toBe(true);
        expect(drawingsPage.checkIfRowIsDisplayed(2)).toBe(true);
        expect(drawingsPage.checkIfRowIsDisplayed(3)).toBe(true);
    });

    it('ensure that correct drawings are displayed in the list', ()=> {
        drawingsPage.enterTextInSearchBox('YES','E3.0');
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(3);
        })        
        expect(drawingsPage.checkIfRowIsDisplayed(0)).toBe(true);
        expect(drawingsPage.checkIfRowIsDisplayed(1)).toBe(false);
        expect(drawingsPage.checkIfRowIsDisplayed(2)).toBe(true);
        expect(drawingsPage.checkIfRowIsDisplayed(3)).toBe(true);
    });
})