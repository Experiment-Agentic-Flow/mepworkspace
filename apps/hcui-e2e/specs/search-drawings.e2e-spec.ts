import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { protractor } from 'protractor/built/ptor';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Search drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();    
    const estimateName = generateUniqueName('Search drawings tests');

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E1.1 - Trimble WCO.pdf','E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that real time filter is applied and correct number of drawings are displayed', ()=> {
        drawingsPage.enterTextInSearchBox('E3');
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(4);
        });        
    });

    it('FAILING !! - Test 2 - ensure that real time filter is applied and displayed drawing names are correct', ()=> {
        drawingsPage.getAllDrawingNames().then((drawings) => {
            expect(drawings).toEqual(['E3.01 Level 1 Lighting Plan','E3.02 Level 2 Lighting Plan','E3.03 Level 3 Lighting Plan','E3.1 - Trimble WCO']);
        });      
    });

    it('Test 3 - ensure that further real time filter is applied and correct number of drawings are displayed', ()=> {
        drawingsPage.enterTextInSearchBox('.0', true);
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(3);
        });
    });

    it('FAILING !! - Test 4 - ensure that further real time filter is applied and displayed drawing names are correct', ()=> {
        drawingsPage.getAllDrawingNames().then((drawings) => {
            expect(drawings).toEqual(['E3.01 Level 1 Lighting Plan','E3.02 Level 2 Lighting Plan','E3.03 Level 3 Lighting Plan']);
        });
    })

    it('Test 5 - ensure that clearing filter is applied automatically and displayed drawing number is correct', ()=> {
        drawingsPage.enterTextInSearchBox(protractor.Key.BACK_SPACE, false) 
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(4);
        });
    });

    it('FAILING !! - Test 6 - ensure that clearing filter is applied automatically and displayed drawing names are correct', ()=> {     
        drawingsPage.getAllDrawingNames().then((drawings) => {
            expect(drawings).toEqual(['E3.01 Level 1 Lighting Plan','E3.02 Level 2 Lighting Plan','E3.03 Level 3 Lighting Plan','E3.1 - Trimble WCO']);
        });
    });

    it('Test 7 - ensure that clearing filter is applied automatically and displayed drawing number is correct', () => {
        drawingsPage.clickClearSearchDrawingFilterButton();
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed) => {
            expect(numberOfDrawingsDisplayed).toEqual(5);
        });
    });

    it('FAILING !! - Test 8 - ensure that clear filter is applied automatically and displyed drawing names are correct', () => {        
        drawingsPage.getAllDrawingNames().then((drawings) => {
            expect(drawings).toEqual(['E1.1 - Trimble WCO','E3.01 Level 1 Lighting Plan','E3.02 Level 2 Lighting Plan','E3.03 Level 3 Lighting Plan','E3.1 - Trimble WCO']);
        });
    });

    it('Test 9 - ensure that correct drawings are displayed in the list', ()=> {
        drawingsPage.clearSearchBox();
        drawingsPage.enterTextInSearchBox('.1', true);
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed) => {
            expect(numberOfDrawingsDisplayed).toEqual(2);
        });
    });

    it('FAILING !! - Test 10 - ensure that correct drawings are displayed in the list', ()=> {
        drawingsPage.getAllDrawingNames().then((drawings) => {
            expect(drawings).toEqual(['E1.1 - Trimble WCO','E3.1 - Trimble WCO']);
        });
    });
})