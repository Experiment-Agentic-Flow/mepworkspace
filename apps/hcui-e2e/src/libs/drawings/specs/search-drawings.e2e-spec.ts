import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
const dateFormat = require('dateformat');

describe('Search drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();    
    const estimateName = 'Search drawings tests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that real time filter is applied', ()=> {
        drawingsPage.enterTextInSearchBox('E3');
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(4);
        });        
        expect(drawingsPage.isDrawingRowDisplayed(0)).toBe(true);
        expect(drawingsPage.isDrawingRowDisplayed(1)).toBe(true);
        expect(drawingsPage.isDrawingRowDisplayed(2)).toBe(true);
        expect(drawingsPage.isDrawingRowDisplayed(3)).toBe(true);
    });

    it('Test 2 - ensure that correct drawings are displayed in the list', ()=> {
        drawingsPage.enterTextInSearchBox('E3.0', true);
        drawingsPage.getDisplayedDrawingsNumber().then((numberOfDrawingsDisplayed)=>{
            expect(numberOfDrawingsDisplayed).toEqual(3);
        });
        drawingsPage.getAllDrawingNames().then((drawings) => {
            expect(drawings).toContain('E3.01 Level 1 Lighting Plan');
            expect(drawings).toContain('E3.02 Level 2 Lighting Plan');
            expect(drawings).toContain('E3.03 Level 3 Lighting Plan');
        });
    });
})