import { browser } from 'protractor';
import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { deleteDrawing } from '../utils/delete-drawings.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';

describe('Next select system button tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const estimateName = generateUniqueName('Next: Select Syetsm Tests');
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that button is not clickable when no files are uploaded', ()=> {
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(true);
        })
        secondaryNavigationPage.clickDrawingsLink();
    });

    // it('Test 2 - ensure that button is disabled', ()=> {
    //        expect(drawingsPage.selectSystemsButton.getAttribute('aria-disabled')).toBe('true');
    // });

    it('Test 3 - ensure that button is enabled when a file is uploaded', ()=> {
        uploadFilesOneByOne('E1.1 - Trimble WCO.pdf');
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(true);
        })
        //expect(drawingsPage.selectSystemsButton.isEnabled()).toBe(true);
        secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test 4 - ensure that button is not clickable when a file is deleted and list is empty', ()=> {
        deleteDrawing(0);
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(true);
        })
        secondaryNavigationPage.clickDrawingsLink();
        //expect(drawingsPage.selectSystemsButton.isEnabled()).toBe(true);
    });

    it('Test 5 - ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', ()=> {
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        drawingsPage.clickSelectSystemButton().then((result)=>{
            expect(result).toBe(true);
        })
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl+'/picklist');
    });
})