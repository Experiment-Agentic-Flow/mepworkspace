import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate  } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec07 - Blank drawing name tests', () => {
    const drawingsPage = new DrawingsPage();

    const estimateName = generateUniqueName('BlankDrawingNameTests');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that an error message is displayed when drawing name is blanked out', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameUsingBackSpaces(0);

        expect(await drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeTruthy();
    });

    it('Test02 ensure that error message displayed on the correct row when drawing name is blanked out', async () => {
        expect(await drawingsPage.isBlankDrawingErrorMessageDisplayed(1)).toBeFalsy();
    });

    it('Test03 ensure that error message text is correct', async () => {
        expect(await drawingsPage.getDrawingNameBlankErrorMessageText(0)).toEqual('Name is required.');
    });

    it('Test04 ensure that drawing name is reverted back to original name when clicked outside of edit box', async () => {
        await drawingsPage.searchBox.click();
        
        expect(await drawingsPage.getDrawingName(0)).toEqual('E1.1 - Trimble WCO');
    });

    it('Test05 ensure that drawing name is reverted back to original name when hit ENTER key', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameUsingBackSpaces(0);
        await drawingsPage.getEditDrawingNameInputBoxElement(0).sendKeys(protractor.Key.ENTER)
        
        expect(await drawingsPage.isBlankDrawingErrorMessageDisplayed(0)).toBeFalsy();
        expect(await drawingsPage.getDrawingName(0)).toEqual('E1.1 - Trimble WCO');
    });
});
