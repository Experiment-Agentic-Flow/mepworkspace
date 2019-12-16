import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { protractor } from 'protractor/built/ptor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec02 - Search drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Search drawings tests');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);

        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO');
        await drawingsPage.uploadSingleFile('E3.1 - Trimble WCO');
        await drawingsPage.uploadSingleFile('E3.05 Roof Level Lighting Plan');
        await drawingsPage.uploadSingleFile('E4.05 Roof Level Power Plan.pdf');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that real time filter is applied automatically and correct drawings are displayed', async () => {
        await drawingsPage.enterTextInSearchBox('E3');
        
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        const drawings = await drawingsPage.getAllDrawingNames();

        expect(numberOfDrawingsDisplayed).toEqual(2);
        expect(drawings).toContain('E3.1 - Trimble WCO');
        expect(drawings).toContain('E3.05 Roof Level Lighting Plan');
    });

    it('Test02 ensure that further real time filter is applied automatically and correct drawings are displayed', async () => {
        await drawingsPage.enterTextInSearchBox('.0', true);
        
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        const drawings = await drawingsPage.getAllDrawingNames();

        expect(numberOfDrawingsDisplayed).toEqual(1);
        expect(drawings).toContain('E3.05 Roof Level Lighting Plan');
    });

    it('Test03 ensure that updating filter is applied automatically and correct drawings are displayed', async () => {
        await drawingsPage.enterTextInSearchBox(protractor.Key.BACK_SPACE, false)
        
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        const drawings = await drawingsPage.getAllDrawingNames();

        expect(numberOfDrawingsDisplayed).toEqual(2);
        expect(drawings).toContain('E3.1 - Trimble WCO');
        expect(drawings).toContain('E3.05 Roof Level Lighting Plan');
    });

    it('Test04 ensure that clearing filter is applied automatically and correct drawings are displayed', async () => {
        await drawingsPage.clearSearchBox();
        
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        const drawings = await drawingsPage.getAllDrawingNames();

        expect(numberOfDrawingsDisplayed).toEqual(5);
        expect(drawings).toContain('E2.1 - Trimble WCO');
        expect(drawings).toContain('E3.05 Roof Level Lighting Plan');
        expect(drawings).toContain('E4.05 Roof Level Power Plan');
        expect(drawings).toContain('E3.1 - Trimble WCO');
        expect(drawings).toContain('E1.1 - Trimble WCO');
    });
})