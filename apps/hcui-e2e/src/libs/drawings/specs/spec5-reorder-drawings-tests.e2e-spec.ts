import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadFilesOneByOne, uploadSingleFile } from '../utils/upload-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { protractor, browser, ExpectedConditions } from 'protractor';
import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Reorder drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimateName = generateUniqueName('ReorderDrawingsTests');

    beforeAll(async (done)=>{        
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that drawings can be reordered using reorder drawing icon', ()=> {
        drawingsPage.dragAndDropFromTo(1,3);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1','E3.03 Level 3 Lighting Plan Page 1','E3.1 - Trimble WCO Page 1'])
    }) 

    it('Test 2 - ensure that reordered drawings are saved in estimate', ()=> {    
        drawingsPage.clickBackToEstimatesButton();        
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1','E3.03 Level 3 Lighting Plan Page 1','E3.1 - Trimble WCO Page 1']);
    });

    it('Test 3 - ensure that filtered drawings can be reordered', ()=> {   
        drawingsPage.enterTextInSearchBox('E3.0');
        drawingsPage.dragAndDropFromTo(2,0);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.03 Level 3 Lighting Plan Page 1','E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1'])
    });

    it('Test 4 - ensure that ordering of the filtered drawings is retained after filter is cleared', ()=> {  
        drawingsPage.enterTextInSearchBox(protractor.Key.BACK_SPACE, true);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.03 Level 3 Lighting Plan Page 1','E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1','E3.1 - Trimble WCO Page 1'])
        drawingsPage.clearSearchDrawingFilterInputBox();
    });

    // it('Test 5 - ensure that all reorder drawing icons are not available when one of the drawings is in edit mode', ()=> {  
    //     drawingsPage.clickEditDrawingButton(1);
    //     drawingsPage.enterNewDrawingName(1,'TEST');
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(0);        
    // });

    // it('Test 6 - ensure that all reorder drawing icons become available as soon as edit is cancelled', ()=> {  
    //     drawingsPage.cancelEditUsingEscapeKey(1);
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(4);        
    // });

    // it('Test 7 - ensure that all reorder drawing icons become available as soon as edit is commited', ()=> { 
    //     drawingsPage.clickEditDrawingButton(1);
    //     drawingsPage.enterNewDrawingName(1,'TEST'); 
    //     drawingsPage.commitEditUsingEnterKey(1);
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(4);        
    // });

    // it('Test 8 - ensure that all reorder drawing icons become available as soon as clicked outside of the edit box', ()=> { 
    //     drawingsPage.clickEditDrawingButton(0);
    //     drawingsPage.searchBox.click();
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(4);        
    // });

    // it('Test 9 - ensure that all reorder drawing icons are not available while drawing conversion is in progress', (done)=> {  
    //     browser.waitForAngularEnabled(false);
    //     uploadSingleFile('E4.05 Roof Level Power Plan');
    //     browser.wait(ExpectedConditions.presenceOf(drawingsPage.disabledListItem), 10000).then(
    //         () => {
    //             expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(0);
    //             done();
    //         },
    //         () => {
    //             expect(false).toEqual(true, 'drawing placeholder not found');
    //             done();
    //         });            
    // });

    // it('Test 10 - ensure that all reorder drawing icons become available as soon as drawing conversion is complete', ()=> {  
    //     browser.waitForAngularEnabled(true);
    //     browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(0),15000);
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(5);   
    // });    

    // it('Test 11 - ensure that while a drawing is being edited and reorder drawing is disabled, when other drawing is clicked for editing, reorder drawing icons are still unavilable', ()=> {  
    //     drawingsPage.clickEditDrawingButton(0);
    //     drawingsPage.enterNewDrawingName(0,'A1 Drawing');
    //     drawingsPage.clickEditDrawingButton(1);
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(0);   
    // });    

    // it('Test 12 - ensure that while a drawing is being edited and reorder drawing is disabled, when other drawing is clicked for deletion, reorder drawing icons become avilable', ()=> {  
    //     drawingsPage.clickDeleteDrawingButton(0);
    //     deleteDrawingPopUpPage.clickCancelOnDeleteDrawingDialogue();
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(5);   
    // });

    // it('Test 13 - ensure that while a drawing is being edited and reorder drawing is disabled, when preview image is displayed for a drawing, reorder drawing icons become available', ()=> {  
    //     drawingsPage.clickEditDrawingButton(0);
    //     drawingsPage.clickDrawingThumbnail(1);
    //     browserWaitUntilVisibilityOf(previewImagePopUpPage.previewImage, 15000);
    //     previewImagePopUpPage.closePreviewImage();
    //     expect(drawingsPage.getNumberOfDisplayedReorderDrawingIcons()).toEqual(5);   
    // });
})