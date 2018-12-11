import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { navigateToEstimatesPage } from '../../estimates/utils/navigation-helper.util';

describe('Delete drawing tests', ()=>{
    const drawingsPage = new DrawingsPage(); 
    const estimatesPage = new EstimatesPage();

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Delete Drawings');
        drawingsPage.uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf','E1.1 - Trimble WCO.pdf'); 
    })

    afterAll(() => {
        deleteEstimates('Delete Drawings');
    });

    it('ensure that delete drawing can be canceled by clicking No', ()=> {
        drawingsPage.clickDeleteDrawingButton(0);
        expect(drawingsPage.deleteDrawingPopUp.isDisplayed());
        drawingsPage.clickNoOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
    }) 

    it('ensure that drawing is deleted and drawing list is refreshed', ()=> {
        drawingsPage.clickDeleteDrawingButton(0);
        drawingsPage.clickYesOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    }) 
    
    it('ensure that drawing can be deleted while being edited', ()=> {
        drawingsPage.clickEditDrawingButton(0);
        drawingsPage.clickDeleteDrawingButton(0);
        drawingsPage.clickYesOnDeleteDrawingDialogue();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    }) 

    it('ensure that changes are saved in estimate after drawing is deleted', ()=> {
        navigateToEstimatesPage();
        estimatesPage.enterEstimateNameInSearchBox('Delete Drawings');
        estimatesPage.clickOnSerachedEstimate('Delete Drawings');
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    }) 

})