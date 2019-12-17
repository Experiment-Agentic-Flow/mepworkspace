import { browser } from 'protractor';
import { createNewEstimate, deleteEstimate } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../pages/create-estimate-pop-up.page';

describe('Spec02 - RedirectToTakeoffPage-BasicTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('RedirectToTakeoffPage-BasicTests');
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.MetricUnit);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that when an empty estimate is opened it redirects to drawings page', async () => {
       expect(await browser.getCurrentUrl()).toEqual(DrawingsPage.pageURL);
    });

    it('Test02 esnure that when an estimate with drawings is opened it redirects to takeoff page', async () => {
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.clickBackToEstimatesLink(estimateName);
        await estimatesPage.clickOnEstimate(estimateName);

        expect(await browser.getCurrentUrl()).toEqual(TakeoffPage.pageUrl);
    });
})