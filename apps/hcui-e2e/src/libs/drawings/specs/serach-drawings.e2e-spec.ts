import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';

describe('Search drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();    
    const estimateName = 'Search drawings tests';

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadFilesOneByOne('E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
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