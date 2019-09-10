import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browser } from 'protractor';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

// Failing due to drawing conversion bug. These tests cannot work reliably until the bug is fixed.
describe('FAILING INTERMITTENTLY (CONVERSION BUG) Upload multi page file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('Upload Multi Page File');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('4PagePDF.pdf', 4, 0);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that correct number of rows are displayed in the list', () => {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
    });

    it('Test 2 - ensure that auto created drawing names are correct', ()=> {
        expect(drawingsPage.getAllDrawingNames()).toEqual([
            '4PagePDF Page 1',
            '4PagePDF Page 2',
            '4PagePDF Page 3',
            '4PagePDF Page 4'
        ]);
    })

    it('Test 3 - ensure that uploaded files are saved in estimate', async ()=> {
        await drawingsPage.clickBackToEstimatesLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.menuButton.click();
        await takeoffPage.drawingsDropDownLink.click();
        await drawingsPage.hasPageLoaded();

        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
        expect(drawingsPage.getAllDrawingNames()).toEqual([
            '4PagePDF Page 1',
            '4PagePDF Page 2',
            '4PagePDF Page 3',
            '4PagePDF Page 4'
        ]);
    })
})