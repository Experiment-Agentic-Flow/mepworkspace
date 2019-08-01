import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { uploadSingleFile } from '../utils/upload-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';

describe('Continue without drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Continue without drawings');
    const drawingName = 'E4.05 Roof Level Power Plan';
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that "continue without drawings" link is displayed for a new estimate', async () => {
        await expect(drawingsPage.continueWithoutDrawingsLink.isDisplayed()).toBeTruthy();
    });

    it('Test 2 - ensure that link text is correct', async () => {
        await expect(drawingsPage.continueWithoutDrawingsLink.getText()).toEqual('Continue without drawings');
    });

    it('Test 3 - ensure that when "continue without drawings" link is clicked, it displays Systems page', async () => {
        await drawingsPage.continueWithoutDrawingsLink.click();
        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/picklist');
    });

    it('Test 4 - ensure that "continue without drawings" link is not displayed when a drawing is uploaded', async () => {
        await secondaryNavigationPage.clickDrawingsLink();
        await uploadSingleFile(drawingName);
        await expect(drawingsPage.continueWithoutDrawingsLink.isPresent()).toBeFalsy();
    });

    it('Test 5 - ensure that "continue without drawings" link is displayed when all the drawings are deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        await browser.refresh();
        await browserWaitUntilElementIsClickable(drawingsPage.continueWithoutDrawingsLink, 120000);
        await expect(drawingsPage.continueWithoutDrawingsLink.isDisplayed()).toBeTruthy();
    });

})