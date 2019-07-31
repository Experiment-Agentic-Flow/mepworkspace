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
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that button is enabled when a file is uploaded', async ()=> {
        await uploadFilesOneByOne('E1.1 - Trimble WCO.pdf');
        const wasClicked = await drawingsPage.clickSelectSystemButton();

        await expect(wasClicked).toBe(true);
        await secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test 2 - ensure that button is clickable when a file is deleted and list is empty', async ()=> {
        await deleteDrawing(0);
        const wasClicked = await drawingsPage.clickSelectSystemButton();
        await expect(wasClicked).toBe(true);
        await secondaryNavigationPage.clickDrawingsLink();
    });

    it('Test 3 - ensure that button is clickable when a file is uploaded and correct url is displayed when button is clicked', async ()=> {
        await uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf');
        await drawingsPage.clickSelectSystemButton();
        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl +'/picklist');
    });
})