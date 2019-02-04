import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { deleteDrawing } from '../utils/delete-drawings.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
const dateFormat = require('dateformat');

describe('Next select system button tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimateName = 'Next: Select Syetsm Tests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that button is not clickable when no files are uploaded', ()=> {
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(false);
        })
    });

    it('Test 2 - ensure that button is disabled', ()=> {
           expect(drawingsPage.selectSystemsButton.getAttribute('ng-reflect-disabled')).toBe('true');
    });

    it('Test 3 - ensure that button is enabled when a file is uploaded', ()=> {
        uploadFilesOneByOne('E1.1 - Trimble WCO.pdf');
        expect(drawingsPage.selectSystemsButton.getAttribute('ng-reflect-disabled')).toBe('false');
    });

    it('Test 4 - ensure that button is not clickable when a file is deleted and list is empty', ()=> {
        deleteDrawing(0);
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(false);
        })
        expect(drawingsPage.selectSystemsButton.getAttribute('ng-reflect-disabled')).toBe('true');
    });

    it('Test 5 - ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', ()=> {
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(true);
        })
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl+'/material');
    });
})