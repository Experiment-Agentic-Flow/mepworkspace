import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

const dateFormat = require('dateformat');

describe('Filtering estimates tests', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();

    const estimateName1 = 'TEST1'
    const estimateName2 = 'TEST2'
    const estimateName3 = generateUniqueName('FilteringEstimates1');
    const estimateName4 = generateUniqueName('FilteringEstimates12');
    const estimateName5 = generateUniqueName('FilteringEstimates123');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        //deleteAllEstimates();
        createNewEstimates(estimateName1,estimateName2,estimateName3,estimateName4,estimateName5);
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that real time filter is applied and correct number of estimates are displayed', () => {
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.inputTextInEstimateSearchBox('FilteringEstimates1');
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(3);
    });

    it('Test 2 - ensure that real time filter is applied and filtered estimate names are correct', () => {
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4, estimateName3]);
    });

    it('Test 3 - ensure that further real time filter is applied and filtered estimate names are correct', () => {
        estimatesPage.inputTextInEstimateSearchBox('2');
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(2);
    });

    it('Test 4 - ensure that further real time filter is applied and filtered estimate names are correct', () => {
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4]);
    });

    it('Test 5 - ensure that clearing the filter is also applied automatically', () => {
        estimatesPage.sendBackspaceInEstimateNameSearchBox();
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(5);
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4, estimateName3, estimateName2, estimateName1]);
    });

    it('Test 6 - esnures that estimates can be filtered using sub-string', () => {
        estimatesPage.inputTextInEstimateSearchBox('1');
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(4);
    })
})