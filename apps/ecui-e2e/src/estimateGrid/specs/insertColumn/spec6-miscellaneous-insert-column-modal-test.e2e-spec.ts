import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { async } from "q";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Validate cancel button", async () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
    });

    beforeEach(async () => {
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
    });

    afterAll(async () => {
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Clicking the cancel button after selecting a field should not insert the selected column", async () => {
        await estimateGridPage.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
        await estimateGridPage.clickInsertColumnModalCancelButton();
        expect(await estimateGridPage.getGridColumnHeaders()).toEqual(jsonEstimateGridData.defaultColumns.laborView);
    });
});