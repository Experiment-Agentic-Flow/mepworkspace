import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates  } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { uploadFilesOneByOne, uploadSingleFile } from '../../../common_e2e_files/utils/upload-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Blank drawing name tests', () => {
    const drawingsPage = new DrawingsPage();

    const estimateName = generateUniqueName('BlankDrawingNameTests');

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf','E3.05 Roof Level Lighting Plan.pdf');
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that an error message is displayed when drawing name is blanked out', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.sendBackspaceInDrawingNameInputBox(0);
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeTruthy();
    });

    it('Test 2 - ensure that error message displayed on the correct row when drawing name is blanked out', () => {
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(1)).toBeFalsy();
    });

    it('Test 3 - ensure that error message text is correct', () => {
        expect(drawingsPage.getBlankDrawingNameErrorMessageText(0)).toEqual('Name is required.');
    });

    it('FAILING !! - Test 4 - ensure that drawing name is reverted back to original name when clicked outside of edit box', () => {
        drawingsPage.searchBox.click();
        expect(drawingsPage.getDrawingName(0)).toEqual('E3.05 Roof Level Lighting Plan');
    });

    it('Test 5 - ensure that blank drawing name cannot be accepted using ENTER key', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.sendBackspaceInDrawingNameInputBox(0);
        drawingsPage.getEditDrawingNameInputBoxElement(0).sendKeys(protractor.Key.ENTER)
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeTruthy();
    });

    it('Test 6 - ensure that no blank drawing name error message is displayed after a new file upload is requested', () => {
        uploadSingleFile('E1.1-rev1 - Trimble WCO');
        expect(drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeFalsy();
    });

});
