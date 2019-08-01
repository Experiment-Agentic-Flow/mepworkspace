import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne, uploadSingleFile, uploadMultipleFiles } from '../utils/upload-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Blank drawing name tests', () => {
    const drawingsPage = new DrawingsPage();

    const estimateName = generateUniqueName('BlankDrawingNameTests1');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await uploadMultipleFiles(1, 'E4.05 Roof Level Power Plan.pdf');
        await uploadMultipleFiles(1, 'E3.05 Roof Level Lighting Plan.pdf');
        done();
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that an error message is displayed when drawing name is blanked out', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.sendBackspaceInDrawingNameInputBox(0);
        await expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeTruthy();
    });

    it('Test 2 - ensure that error message displayed on the correct row when drawing name is blanked out', async () => {
        await expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(1)).toBeFalsy();
    });

    it('Test 3 - ensure that error message text is correct', async () => {
        await expect(drawingsPage.getBlankDrawingNameErrorMessageText(0)).toEqual('Name is required.');
    });

    it('Test 4 - ensure that drawing name is reverted back to original name when clicked outside of edit box', async () => {
        await drawingsPage.searchBox.click();
        await expect(drawingsPage.getDrawingName(0)).toEqual('E4.05 Roof Level Power Plan');
    });

    it('Test 5 - ensure that blank drawing name cannot be accepted using ENTER key', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.sendBackspaceInDrawingNameInputBox(0);
        await drawingsPage.getEditDrawingNameInputBoxElement(0).sendKeys(protractor.Key.ENTER)
        await expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeFalsy();
    });

    it('Test 6 - ensure that no blank drawing name error message is displayed after a new file upload is requested', async () => {
        await uploadMultipleFiles(1,'E1.1-rev1 - Trimble WCO.pdf');
        await expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeFalsy();
    });

});
