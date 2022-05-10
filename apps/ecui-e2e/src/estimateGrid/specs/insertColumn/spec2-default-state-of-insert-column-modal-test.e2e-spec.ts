import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../../../costTypeTable/pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../../globals/cost-type-table-global";
import { NavigateToAnyOfTheSLTUtil } from "../../../systemLevelTable/utils/navigation-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const costTypeTablePage = new CostTypeTablePage();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Default state of insert column modal", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await navigateToAnyOfTheSLTUtil.navigateToCTT();
        await costTypeTablePage.getCostCategoryNameList();
        await CostTypeTableGlobals.costCategoryNameList.splice(0, 0, jsonEstimateGridData.costTypesAndWBSFields.wbsFieldsHeaderText);
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
    });

    afterEach(async () => {
        await estimateGridPage.clickInsertColumnModalCancelButton();
    });

    afterAll(async () => {
        await estimateGridPage.clickInsertColumnModalCancelButton();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - By default, Apply button should be in the disabled state", async () => {
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
        expect(await estimateGridPage.isApplyButtonInsertColumnModalEnabled()).toBe(false);
    });

    it("Test02 - By default, Both the WBS and Cost Types sections should be in the collapsed state", async () => {
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
        expect(await estimateGridPage.isAllTheInsertColumnModalFieldHeadersCollapsed()).toBe(true);
    });

    it("Test03 - Verify the list of field headers displayed in the insert column modal", async () => {
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
        expect(await estimateGridPage.getTheListOfInsertColumnModalFieldHeaders()).toEqual(CostTypeTableGlobals.costCategoryNameList)
    });

    it("Test04 - The default columns that are present in the takeoff view should be in the disabled state in the insert column modal", async () => {
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.takeoffView)).toBe(true);
    });

    it("Test05 - The default columns that are present in the All Details view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[0]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.allDetailsView)).toBe(true);
    });

    it("Test06 - The default columns that are present in the Labor view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.laborView)).toBe(true);
    });

    it("Test07 - The default columns that are present in the Materials view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[2]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.materialsView)).toBe(true);
    });

    it("Test08 - The default columns that are present in the Equipment view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[3]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.equipmentView)).toBe(true);
    });

    it("Test09 - The default columns that are present in the Subcontractor view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[4]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.subcontractorView)).toBe(true);
    });

    it("Test10 - The default columns that are present in the Incomplete Takeoff view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[5]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.incompleteTakeoff)).toBe(true);
    });

    it("Test11 - The default columns that are present in the Unit Prices view should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[6]);
        expect(await estimateGridPage.isVisibleColumnFieldsDisabledInTheInserColumnModal(jsonEstimateGridData.defaultColumns.unitPrices)).toBe(true);
    });

});