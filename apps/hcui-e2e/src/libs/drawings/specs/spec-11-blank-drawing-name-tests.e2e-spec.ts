import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Blank drawing name tests', () => {
    const drawingsPage = new DrawingsPage();

    const estimateName = generateUniqueName('BlankDrawingNameTests');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that an error message is displayed when drawing name is blanked out', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameUsingBackSpaces(0);

        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeTruthy();
    });

    it('Test 2 - ensure that error message displayed on the correct row when drawing name is blanked out', async () => {
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(1)).toBeFalsy();
    });

    it('Test 3 - ensure that error message text is correct', async () => {
        expect(drawingsPage.getDrawingNameBlankErrorMessageText(0)).toEqual('Name is required.');
    });

    it('Test 4 - ensure that drawing name is reverted back to original name when clicked outside of edit box', async () => {
        await drawingsPage.searchBox.click();
        
        expect(drawingsPage.getDrawingName(0)).toEqual('E1.1 - Trimble WCO');
    });

    it('Test 5 - ensure that blank drawing name cannot be accepted using ENTER key', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameUsingBackSpaces(0);
        await drawingsPage.getEditDrawingNameInputBoxElement(0).sendKeys(protractor.Key.ENTER)
        
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeFalsy();
    });

    it('Test 6 - ensure that no blank drawing name error message is displayed after a new file upload is requested', async () => {
        await drawingsPage.uploadSingleFile('E3.1 - Trimble WCO.pdf');
        
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeFalsy();
    });

});
