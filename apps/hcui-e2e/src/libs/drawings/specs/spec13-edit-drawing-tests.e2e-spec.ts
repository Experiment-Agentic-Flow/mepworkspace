import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browserWaitUntilElementIsClickable, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser, ExpectedConditions } from 'protractor';

describe('Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Edit Drawings');

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        done();
    })

    afterAll(() => {
    });

    it('Test 1 - ensure that only one row can be edited at a time', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(true);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(false);
        
        await drawingsPage.clickEditDrawingButton(1);
        await drawingsPage.clickEditDrawingButton(1);
        
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(true);
        
        await drawingsPage.cancelEditUsingEscapeKey(1);
    })

    it('Test 2 - ensure that drawing edit can be canceled using ESCAPE', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameInEditDrawingBox(0);
        await drawingsPage.enterNewDrawingName(0, 'NAME-EDIT-TO-BE-CANCELLED');
        await drawingsPage.cancelEditUsingEscapeKey(0);
        
        expect(drawingsPage.getDrawingName(0)).toEqual('E1.1 - Trimble WCO');
    })

    it('Test 3 - ensure that drawing edit can be committed using ENTER', async () => {
        await drawingsPage.clickEditDrawingButton(1);
        await drawingsPage.clearDrawingNameInEditDrawingBox(1);
        await drawingsPage.enterNewDrawingName(1, 'FIRST-UPLOADED-DRAWING-EDIT-A');
        await drawingsPage.commitEditUsingEnterKey(1);
        
        expect(drawingsPage.getDrawingName(1)).toEqual('FIRST-UPLOADED-DRAWING-EDIT-A');
    })

    it('Test 4 - ensure that edit drawing is cancelled when clicked outside of the edit input box', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.searchBox.click();
        
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
    })
    
    it('Test 5 - ensure that edited drawing name is saved when clicked outside of the edit input box', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameInEditDrawingBox(0);
        await drawingsPage.enterNewDrawingName(0, 'Check if text is saved when clicked outside of the box');
        await drawingsPage.searchBox.click();
        
        expect(drawingsPage.getDrawingName(0)).toEqual('Check if text is saved when clicked outside of the box');
    })

    it('Test 6 - ensure that long drawing name can be entered', async () => {
        await drawingsPage.clickEditDrawingButton(0);
        await drawingsPage.clearDrawingNameInEditDrawingBox(0);
        await drawingsPage.enterNewDrawingName(0, "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
        await drawingsPage.commitEditUsingEnterKey(0);
        
        expect(drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    it('Test 7 - ensure that changes are saved in estimate after drawing is edited', async () => {
        await drawingsPage.clickBackToEstimatesLink();
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));
        await estimatesPage.clickOnEstimate(estimateName);
        await browserWaitUntilElementIsClickable(takeoffPage.menuButton, 120000);
        await takeoffPage.menuButton.click();
        await takeoffPage.drawingsDropDownLink.click();
        await drawingsPage.hasPageLoaded();
        
        expect(drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    // Failure due to drawing conversion bug. This test cannot work reliably until the bug is fixed.
    // We are purposely not waiting for the upload to complete before continuing execution as we want to perform edit actions while
    // the conversion is in progress, therefore the current upload retry logic cannot help stablise this test.
    xit('FAILING (CONVERSION BUG) - Test 8 - ensure that drawing remains in edit mode after the drawing list is refreshed and the edit has not been lost', async () => {
        
        drawingsPage.uploadSingleFile('E4.04 Level4 Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);
        await browser.executeScript('window.scrollTo(0,100000);')

        await drawingsPage.clickEditDrawingButton(2);
        await drawingsPage.clearDrawingNameInEditDrawingBox(2);
        await drawingsPage.enterNewDrawingName(2,'FIRST-UPLOADED-DRAWING-EDIT-B');

        await browserWaitUntilExpression(async ()=> await drawingsPage.allUploadedDrawings.count() === 3); 
        await browser.executeScript('window.scrollTo(0,100000);')
        
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(2)).toBeTruthy();
        expect(drawingsPage.getDrawingNameInputBoxText(2)).toEqual('FIRST-UPLOADED-DRAWING-EDIT-B');
    });

    // After refresh the drawing text becomes selected so the below test will actually overwite the name.
    // it('FAIL - Test 11 - ensure that drawing name can be edited further', () => {
    //     drawingsPage.enterNewDrawingName(0,'12345');
    //     expect(drawingsPage.getTextFromEditDrawingNameBox(0)).toEqual('A TEST12345');
    // });
})
