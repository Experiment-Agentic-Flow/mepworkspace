import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Accessing insert column options", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
    });

    afterAll(async () => {
        await estimateGridPage.clickInsertColumnModalCancelButton();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - The user should be able to view insert column options from the context menu upon right-clicking the column header", async () => {
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        expect(await estimateGridPage.getContextMenuOptions()).toEqual(jsonEstimateGridData.contextMenu.whenMoreThan1Column);
    });

    it("Test02 - Clicking on any of the insert column option should display Insert Column Modal", async () => {
        await estimateGridPage.clickContextMenuOption(0);
        expect(await estimateGridPage.isInsertColumnModalDisplayed()).toBe(true);
    });
});