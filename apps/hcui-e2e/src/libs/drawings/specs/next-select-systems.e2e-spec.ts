import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { deleteDrawing } from '../utils/delete-drawings.util';

describe('Next select system button tests', ()=>{
    const drawingsPage = new DrawingsPage();

    beforeAll(()=>{
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Next: Select Syetsm Tests');
    })

    afterAll(() => {
        deleteEstimates('Next: Select Syetsm Tests');
    });

    it('ensure that button is not clickable when no files are uploaded', ()=> {
        drawingsPage.clickNextSelectSystemButton().then((result)=>{
            expect(result).toBe(false);
        })
    });

    it('ensure that button is disabled', ()=> {
           expect(drawingsPage.nextSelectSystemsButton.getAttribute('ng-reflect-disabled')).toBe('true');
    });

    it('ensure that button is enabled when a file is uploaded', ()=> {
        drawingsPage.uploadFilesOneByOne('E1.1 - Trimble WCO.pdf');
        expect(drawingsPage.nextSelectSystemsButton.getAttribute('ng-reflect-disabled')).toBe('false');
    });

    it('ensure that button is not clickable when a file is deleted and list is empty', ()=> {
        deleteDrawing(0);
        drawingsPage.clickNextSelectSystemButton().then((result)=>{
            expect(result).toBe(false);
        })
        expect(drawingsPage.nextSelectSystemsButton.getAttribute('ng-reflect-disabled')).toBe('true');
    });

    it('ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', ()=> {
        drawingsPage.uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        drawingsPage.clickNextSelectSystemButton().then((result)=>{
            expect(result).toBe(true);
        })
        expect(browser.getCurrentUrl()).toEqual(browser.params.url+'/material');
    });

    

})