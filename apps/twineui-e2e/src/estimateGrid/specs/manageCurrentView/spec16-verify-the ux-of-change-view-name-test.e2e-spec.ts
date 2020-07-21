import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { DeleteAllUserDefinedViewsUtil } from '../../utils/delete-all-user-defined-views-helper.util';
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllUserDefinedViewsUtil = new DeleteAllUserDefinedViewsUtil();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Verify the ux of change view name popup", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
        await estimateGridPage.clickManageGroupSort();
        await estimateGridPage.turnOnOrOffGroupByToggle(0);
        await estimateGridPage.saveCurrentViewAs(jsonEstimateGridData.availableViews.twineViews[0]);
        
    });

    afterAll(async () => {
        await estimateGridPage.clickViewModalCancelButton();
        await deleteAllUserDefinedViewsUtil.deleteAllUserDefinedViews();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteAllEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Clicking the change view name option should display the change current view name popup", async () => {
        //await browser.sleep(2000);
        await estimateGridPage.clickChangeViewName();
        expect(await estimateGridPage.isViewModalPopupDisplayed()).toBe(true);
      });
    
      it("Test02 - Verify the title of change view popup modal", async () => {
        expect(await estimateGridPage.getViewModalPopupTitle()).toBe(jsonEstimateGridData.changeViewPopup.title);
      });
    
      it("Test03 - Verify the vien name text input label on the change view popup modal", async () => {
        expect(await estimateGridPage.getViewNameTextInputLabel()).toBe(jsonEstimateGridData.changeViewPopup.viewNameInputLabel);
      });
    
      it("Test04 - The default cursor focus should be in the view name input field", async () => {
        expect(await estimateGridPage.isViewModalTextInputFieldBorderBottomBlue()).toBe(true);
      });

      it("Test05 - Verify the vien type text input label on the change view popup modal", async () => {
        expect(await estimateGridPage.getViewTypeTextInputLabel()).toBe(jsonEstimateGridData.changeViewPopup.viewTypeInputLabel);
      });
    
      it("Test06 - Save button on the change view popup modal should be in the disabled state by default", async () => {
        expect(await estimateGridPage.isSaveButtonViewModalEnabled()).toBe(false);
      });

      it("Test07 - Cancel button on the change view popup modal should be in the enabled state by default", async () => {
        expect(await estimateGridPage.isCancelButtonViewModalEnabled()).toBe(true);
      });

});