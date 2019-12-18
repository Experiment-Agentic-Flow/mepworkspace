import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilElementIsClickable, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { navigateToDrawingsPage } from '../../common/utils/navigation-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec06 - Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Edit Drawings');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that only one row can be edited at a time', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        expect(await drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(true);
        expect(await drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(false);
        
        await drawingsPage.clickEditDrawingButton(1);
        await drawingsPage.clickEditDrawingButton(1);
        
        expect(await drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
        expect(await drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(true);
        
        await drawingsPage.cancelEditUsingEscapeKey(1);
    })

    it('Test02 ensure that drawing edit can be canceled using ESCAPE', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameInEditDrawingBox(0);
        await drawingsPage.enterNewDrawingName(0, 'NAME-EDIT-TO-BE-CANCELLED');
        await drawingsPage.cancelEditUsingEscapeKey(0);
        
        expect(await drawingsPage.getDrawingName(0)).toEqual('E1.1 - Trimble WCO');
    })

    it('Test03 ensure that drawing edit can be committed using ENTER', async () => {
        await drawingsPage.clickEditDrawingButton(1);
        await drawingsPage.clearDrawingNameInEditDrawingBox(1);
        await drawingsPage.enterNewDrawingName(1, 'FIRST-UPLOADED-DRAWING-EDIT-A');
        await drawingsPage.commitEditUsingEnterKey(1);
        
        expect(await drawingsPage.getDrawingName(1)).toEqual('FIRST-UPLOADED-DRAWING-EDIT-A');
    })

    it('Test04 ensure that edit drawing is cancelled when clicked outside of the edit input box', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.searchBox.click();
        
        expect(await drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
    })
    
    it('Test05 ensure that edited drawing name is saved when clicked outside of the edit input box', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameInEditDrawingBox(0);
        await drawingsPage.enterNewDrawingName(0, 'Check if text is saved when clicked outside of the box');
        await drawingsPage.searchBox.click();
        
        expect(await drawingsPage.getDrawingName(0)).toEqual('Check if text is saved when clicked outside of the box');
    })

    it('Test06 ensure that long drawing name can be entered', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameInEditDrawingBox(0);
        await drawingsPage.enterNewDrawingName(0, "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
        await drawingsPage.commitEditUsingEnterKey(0);
        
        expect(await drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    it('Test07 ensure that changes are saved in estimate after drawing is edited', async () => {
        await drawingsPage.clickBackToEstimatesLink(estimateName);
        await estimatesPage.clickOnEstimate(estimateName);
        await navigateToDrawingsPage();
        
        expect(await drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })
})
