import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { deleteAndVerifyMultipleDrawingsOneByOne } from '../utils/delete-drawings.util';
import { navigateToEstimatesPage } from '../../estimates/utils/navigation-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';

describe('Delete multiple drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Delete Multiple Drawings');
        drawingsPage.uploadMultipleFiles(3, "E3.04 Level 4 Lighting Plan.pdf", "E4.05 Roof Level Power Plan.pdf","4PagePDF.pdf");
    })

    afterAll(() => {
        deleteEstimates('Delete Multiple Drawings');
    });

    it('ensure that multiple drawings can be deleted one by one', () => {
        deleteAndVerifyMultipleDrawingsOneByOne();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })

    it('ensure that changes are saved in estimate after multiple drawings are deleted one by one', () => {
        navigateToEstimatesPage();
        estimatesPage.enterEstimateNameInSearchBox('Delete Multiple Drawings');
        estimatesPage.clickOnSerachedEstimate('Delete Multiple Drawings');
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })
})