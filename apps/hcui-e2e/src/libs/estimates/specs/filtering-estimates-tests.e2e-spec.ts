import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

describe('Filtering estimates tests', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();

    const estimateName1 = 'TEST1'
    const estimateName2 = 'TEST2'
    const estimateName3 = generateUniqueName('FilteringEstimates1');
    const estimateName4 = generateUniqueName('FilteringEstimates12');
    const estimateName5 = generateUniqueName('FilteringEstimates123');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await deleteAllEstimates(); // We should use a login that is known to have no estimates instead of deleting all here.
        await createNewEstimates(estimateName1, estimateName2, estimateName3, estimateName4, estimateName5);
        await drawingsPage.clickBackToEstimatesLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName5));
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName1,estimateName2, estimateName3, estimateName4, estimateName5);
        done();
    });

    it('Test 1 - ensure that real time filter is applied and correct number of estimates are displayed', async () => {
        await estimatesPage.inputTextInEstimateSearchBox('FilteringEstimates1');
        expect(estimatesPage.getDisplayedEstimateCount()).toEqual(3);
    });

    it('Test 2 - ensure that real time filter is applied and filtered estimate names are correct', async () => {
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4, estimateName3]);
    });

    it('Test 3 - ensure that further real time filter is applied and filtered estimate names are correct', async () => {
        await estimatesPage.inputTextInEstimateSearchBox('2');
        expect(estimatesPage.getDisplayedEstimateCount()).toEqual(2);
    });

    it('Test 4 - ensure that further real time filter is applied and filtered estimate names are correct', async () => {
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4]);
    });

    it('Test 5 - ensure that clearing the filter is also applied automatically', async () => {
        await estimatesPage.sendBackspaceInEstimateNameSearchBox();
        expect(estimatesPage.getDisplayedEstimateCount()).toEqual(5);
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4, estimateName3, estimateName2, estimateName1]);
    });

    it('Test 6 - esnures that estimates can be filtered using sub-string', async () => {
        await estimatesPage.inputTextInEstimateSearchBox('1');
        expect(estimatesPage.getDisplayedEstimateCount()).toEqual(4);
    })
})