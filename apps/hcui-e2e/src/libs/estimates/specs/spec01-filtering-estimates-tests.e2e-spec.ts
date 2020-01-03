import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../pages/create-estimate-pop-up.page';

describe('Spec01 - Filtering estimates tests', () => {
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();

    const estimateName1 = 'TEST1'
    const estimateName2 = 'TEST2'
    const estimateName3 = generateUniqueName('FilteringEstimates1');
    const estimateName4 = generateUniqueName('FilteringEstimates12');
    const estimateName5 = generateUniqueName('FilteringEstimates123');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await deleteAllEstimates(); 
        await createNewEstimates([estimateName1, estimateName2, estimateName3, estimateName4, estimateName5], EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.clickBackToEstimatesLink(estimateName5);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName1,estimateName2, estimateName3, estimateName4, estimateName5);
        done();
    });

    it('Test01 ensure that real time filter is applied and correct number of estimates are displayed', async () => {
        await estimatesPage.inputTextInEstimateSearchBox('FilteringEstimates1');
        expect(await estimatesPage.getDisplayedEstimateCount()).toEqual(3);
    });

    it('Test02 ensure that real time filter is applied and filtered estimate names are correct', async () => {
        expect(await estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4, estimateName3]);
    });

    it('Test03 ensure that further real time filter is applied and filtered estimate names are correct', async () => {
        await estimatesPage.inputTextInEstimateSearchBox('2');
        expect(await estimatesPage.getDisplayedEstimateCount()).toEqual(2);
    });

    it('Test04 ensure that further real time filter is applied and filtered estimate names are correct', async () => {
        expect(await estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4]);
    });

    it('Test05 ensure that clearing the filter is also applied automatically', async () => {
        await estimatesPage.sendBackspaceInEstimateNameSearchBox();
        expect(await estimatesPage.getDisplayedEstimateCount()).toEqual(5);
        expect(await estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5, estimateName4, estimateName3, estimateName2, estimateName1]);
    });

    it('Test06 esnures that estimates can be filtered using sub-string', async () => {
        await estimatesPage.inputTextInEstimateSearchBox('1');
        expect(await estimatesPage.getDisplayedEstimateCount()).toEqual(4);
    })
})