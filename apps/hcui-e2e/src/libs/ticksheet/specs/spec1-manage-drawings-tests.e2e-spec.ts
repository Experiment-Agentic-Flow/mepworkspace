import { createNewEstimate, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { TicksheetPage } from '../pages/ticksheet.page';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';

describe('Manage drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const ticksheetPage = new TicksheetPage();
    const estimateName = generateUniqueName('ManageDrawingsTests');
    const drawingName = 'E4.05 Roof Level Power Plan';
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        await drawingsPage.continueWithoutDrawingsLink.click();
        await secondaryNavigationPage.clickTakeoffLink();
    });

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test01 - ensure that "Manage Drawings" option is displayed on ticksheet page', async () => {
        await ticksheetPage.clickSelectDrawingBox();
        await expect(ticksheetPage.manageDrawingsOption.isDisplayed()).toBeTruthy();
    });   

    it('Test02 - ensure that correct text is displayed for "Manage Drawings" option in the drop down list', async () => {
        await expect(ticksheetPage.manageDrawingsOption.getText()).toEqual('Manage Drawing List');
    });

    it('Test03 - ensure that when "Manage Drawings" option is clicked, manage drawing list pop up is displayed', async () => {
        await ticksheetPage.clickManageDrawingsOption();
        await expect(ticksheetPage.manageDrawingsPopUp.isDisplayed()).toBeTruthy();
    });

    it('Test04 - ensure that "Manage Drawings" pop up can be saved or canceled', async () => {
        await expect(ticksheetPage.saveChangesButton.isDisplayed()).toBeTruthy();
        await expect(ticksheetPage.cancelChangesButton.isDisplayed()).toBeTruthy();
    });

    it('Test05 - ensure that "Manage Drawings" pop up is closed when clicked on cancel button', async () => {
        await ticksheetPage.cancelChangesButton.click();
        await expect(ticksheetPage.manageDrawingsPopUp.isDisplayed()).toBeFalsy();
    });

})