import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteAllEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browserWaitUntilVisibilityOf, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../estimates/pages/create-estimate-pop-up.page';
const dateFormat = require('dateformat');

describe('Spec10 - Upload single file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Upload Single File');
    const drawingName = 'E1.1 - Trimble WCO';

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await deleteAllEstimates();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 Should display a placeholder drawing in the list while the conversion is in progress, with the correct name', async () => {
        await drawingsPage.uploadSingleFile(drawingName);
        expect(await drawingsPage.getDrawingName(0)).toMatch(drawingName);
    });

    it('Test02 Should no longer display the placeholder drawing in the list after the conversion has completed', async () => {
        await browserWaitUntilExpression(async () => await drawingsPage.allUploadedDrawings.count() === 1);
        const isConversionPlaceHolderPresent = await browserWaitUntilVisibilityOf(drawingsPage.getDrawingConvertingIndicatorElement(0), 100);

        expect(isConversionPlaceHolderPresent).toBeFalsy();
    });

    it('Test03 ensure that uploaded file appears in the data list and that the details are correct', async () => {
        expect(await drawingsPage.getDrawingName(0)).toMatch('E1.1 - Trimble WCO');
        expect(await drawingsPage.getDrawingUploadedText(0)).toContain(dateFormat(new Date(), "mmm d, yyyy"));
    });
});