import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { EstimateGridGlobals } from "../../../globals/estimate-grid-globals";
import { protractor, browser } from "protractor";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonEstimateGridData = require('../../testData/data.json');

let arr = jsonEstimateGridData.defaultColumns.laborView;

describe("Inserting columns", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
        await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
        await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 1, 1);
        await createNewLibraryUtil.createNewCLWithCLItems();
        await estimateGridPage.createNewEstimateAndClickAddItemsButton();
        await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costLibraryName);
        await estimateGridPage.clickExpandCollapseIconWBSPane(0);
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
        await estimateGridPage.selectAllItemFromTheMiddlePaneAndClickAddButton();
        await estimateGridPage.getEstimateItemDetails();
        await estimateGridPage.selectATwineView(jsonEstimateGridData.availableViews.twineViews[1]);
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
    });

    afterAll(async () => {
        await browser.refresh();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Apply button should get enabled as soon as the user selects a field from the insert column modal", async () => {
        await estimateGridPage.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
        expect(await estimateGridPage.isApplyButtonInsertColumnModalEnabled()).toBe(true);
    });

    it("Test02 - Clicking the apply button should insert the selected column to the left of the current column upon selecting Insert Column Left option", async () => {
        await estimateGridPage.clickApplyButtonInsertColumnModal();
        await arr.splice(1, 0, jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0].toString());
        expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
    });

    it("Test03 - If the newly inserted column has any predefined values it has to be populated", async () => {
        await estimateGridPage.zoomIn();
        await estimateGridPage.extractItemCodeOfLaborItemFromTakeoffView();
        expect(await estimateGridPage.getListOfItemCodesFromEstGrid()).toEqual(EstimateGridGlobals.extractedItemCodeOfLaborItem);
    });

    it("Test04 - Once a column is inserted then that column should be in the disabled state in the insert column modal", async () => {
        await estimateGridPage.rightClickOnLaborConversionColumnHeader();
        await estimateGridPage.clickContextMenuOption(1);
        await estimateGridPage.expandFieldHeaderInsertColumnModal("Labor");
        expect(await estimateGridPage.isNewlyAddedColumnFieldDisabledInTheInserColumnModal(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0])).toBe(true);
    });

    it("Test05 - The user should be able to insert multiple columns to the right of the current column upon selecting Insert Column Right option", async () => {
        const multipleFields: string[] = jsonEstimateGridData.costTypesAndWBSFields.multipleFieldsToBeInserted;
        await estimateGridPage.selectMultipleFieldsAndClickApplyButtonInsertColumnModal(multipleFields);
        await arr.splice(6, 0, multipleFields[1]);
        await arr.splice(7, 0, multipleFields[0]);
        expect(await estimateGridPage.getGridColumnHeaders()).toEqual(arr);
    });
});