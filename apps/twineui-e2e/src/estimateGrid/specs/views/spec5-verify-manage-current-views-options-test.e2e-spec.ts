import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { DeleteAllEstimatesUtil } from '../../../estimateLandingPage/utils/delete-all-estimate-helper.util';
import { EstimateGridGlobals } from '../../../globals/estimate-grid-globals';
import { browser } from "protractor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Make sure that manage current view for twine view and user defined view has appropriate items listed under it", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await browser.sleep(5000);
    });

    afterAll(async () => {
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await deleteAllEstimatesUtil.deleteAllExistingEstimates();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Verify manage current view option for twine views", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
        await estimateGridPage.clickAvailableViewsCombobox();
        await estimateGridPage.clickManageCurrentViewOption();
        expect(await estimateGridPage.getListOfManageCurrentViewOption()).toEqual(jsonEstimateGridData.manageCurrentViewOption.twineViews);
    });

    it('Test02 - Edited tag should get appended to the twine view name when the user hides a column', async () => {
        await estimateGridPage.clickAvailableViewsCombobox();
        await estimateGridPage.selectContextMenuOption(
            jsonEstimateGridData.defaultColumns.takeoffView[3],
            jsonEstimateGridData.contextMenu.whenMoreThan1Column[2]
        );
        expect(await estimateGridPage.getAvailableViewsComboBoxButtonText()).toBe(
            jsonEstimateGridData.availableViews.twineViews[3] + ' EDITED'
        );
    });

    it("Test03 - Make sure that saved twine view is displayed under user defined views", async () => {
        await estimateGridPage.saveCurrentViewAs();
        await estimateGridPage.clickAvailableViewsCombobox();
        await estimateGridPage.expandUserDefinedViews();
        expect(await estimateGridPage.getListOfViewsUnderUserDefinedViews()).toContain(EstimateGridGlobals.viewName);
    });

    it("Test04 - Verify manage current view option for user defined views", async () => {
        await estimateGridPage.selectAUserDefinedView(EstimateGridGlobals.viewName);
        await estimateGridPage.clickAvailableViewsCombobox();
        await estimateGridPage.clickManageCurrentViewOption();
        expect(await estimateGridPage.getListOfManageCurrentViewOption()).toEqual(jsonEstimateGridData.manageCurrentViewOption.userDefinedViews);
    });

});