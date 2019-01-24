import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne } from '../utils/upload-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { navigateToEstimatesPageFromDrawingPage } from '../utils/navigation-from-drawings-page-helper.util';
const dateFormat = require('dateformat');

describe('Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'Edit Drawings' + '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that only one row can be edited at a time', () => {
        drawingsPage.clickDrawingName(0);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(true);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(false);
        drawingsPage.clickDrawingName(1);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false);
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(1)).toBe(true);
        drawingsPage.cancelEditUsingCancelEditButton(1);
    })

    it('ensure that edit can be done by clicking on drawing name', () => {
        drawingsPage.clickDrawingName(0);
        expect(drawingsPage.isAcceptEditButtonDisplayed(0)).toBe(true);
        expect(drawingsPage.isCancelEditButtonDisplayed(0)).toBe(true);
        drawingsPage.cancelEditUsingCancelEditButton(0);
    })

    it('ensure that when clicked on edit button, accept drawing and cancel drawing buttons are displayed', () => {
        drawingsPage.clickEditDrawingButton(0);
        expect(drawingsPage.isAcceptEditButtonDisplayed(0)).toBe(true);
        expect(drawingsPage.isCancelEditButtonDisplayed(0)).toBe(true);
        drawingsPage.cancelEditUsingCancelEditButton(0);
    })

    it('ensure that drawing edit can be canceled using ESCAPE', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.enterNewDrawingName(0, 'TEST');
        drawingsPage.cancelEditUsingEscapeKey(0);
        expect(drawingsPage.getDrawingName(0)).toEqual('E4.05 Roof Level Power Plan');
    })

    it('ensure that drawing edit can be committed using accept button', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.enterNewDrawingName(0, 'TEST');
        drawingsPage.cancelEditUsingCancelEditButton(0);
        expect(drawingsPage.getDrawingName(0)).toEqual('E4.05 Roof Level Power Plan');
    })

    it('ensure that drawing edit can be committed using ENTER', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.enterNewDrawingName(0, 'TEST-ENTER');
        drawingsPage.commitEditUsingEnterKey(0);
        expect(drawingsPage.getDrawingName(0)).toEqual('TEST-ENTER');
    })

    it('ensure that drawing edit can be committed using accept button', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.enterNewDrawingName(0, 'TEST');
        drawingsPage.commitEditUingAcceptEditButton(0);
        expect(drawingsPage.getDrawingName(0)).toEqual('TEST');
    })

    it('ensure that long drawing name can be entered', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.enterNewDrawingName(0, "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
        drawingsPage.commitEditUingAcceptEditButton(0);
        expect(drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    it('ensure that changes are saved in estimate after drawing is edited', () => {
        navigateToEstimatesPageFromDrawingPage();
        
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getDrawingName(0)).toEqual("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.");
    })

    it('ensure that edit drawing is cancelled when clicked outside of the edit input box', () => {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.searchBox.click();
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBe(false); 
    })
})