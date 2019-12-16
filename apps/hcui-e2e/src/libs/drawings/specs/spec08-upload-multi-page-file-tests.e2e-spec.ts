import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { navigateToDrawingsPage } from '../../common/utils/navigation-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec08 - Upload multi page file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('Upload Multi Page File');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('4PagePDF.pdf', 4, 0);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that correct number of rows are displayed in the list', async () => {
        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
    });

    it('Test02 ensure that auto created drawing names are correct', async ()=> {
        expect(await drawingsPage.getAllDrawingNames()).toEqual([
            '4PagePDF Page 1',
            '4PagePDF Page 2',
            '4PagePDF Page 3',
            '4PagePDF Page 4'
        ]);
    })

    it('Test03 ensure that uploaded files are saved in estimate', async ()=> {
        await drawingsPage.clickBackToEstimatesLink(estimateName);
        await estimatesPage.clickOnEstimate(estimateName);
        await browser.sleep(1500);
        await navigateToDrawingsPage();

        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
        expect(await drawingsPage.getAllDrawingNames()).toEqual([
            '4PagePDF Page 1',
            '4PagePDF Page 2',
            '4PagePDF Page 3',
            '4PagePDF Page 4'
        ]);
    })
})