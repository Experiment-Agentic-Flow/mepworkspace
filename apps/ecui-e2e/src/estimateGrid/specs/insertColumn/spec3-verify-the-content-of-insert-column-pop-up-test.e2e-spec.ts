import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateEstimateUtil } from "../../../estimateCreationWizard/utils/create-estimate-helper.util";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../../../costTypeTable/pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../../globals/cost-type-table-global";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { GetOnlineWBSTypesFromUIUtil } from "../../../wbsTable/util/get-online-wbs-type-from-ui-helper";
import { WBSGlobals } from "../../../globals/wbs-global";
import { GetCCAndItsTypeUtil } from "../../../costTypeTable/util/get-list-of-cost-category-along-with-its-type-helper.util";
import { NavigateToAnyOfTheSLTUtil } from "../../../systemLevelTable/utils/navigation-helper.util";

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateGridPage = new EstimateGridPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const getOnlineWBSTypesFromUIUtil = new GetOnlineWBSTypesFromUIUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const getCCAndItsTypeUtil = new GetCCAndItsTypeUtil();

const jsonEstimateGridData = require('../../testData/data.json');

describe("Verify the content of insert column modal", () => {

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
        await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
        await createNewWBSUtil.createRequiredNoOfWBSesAndEnableTableSharing(2, 3);
        await systemLevelTablePage.clickEnableDisableWBSTableSharing(3);
        await getOnlineWBSTypesFromUIUtil.getOnlineWBSTypesFromUI();
        await navigateToAnyOfTheSLTUtil.navigateToCTT();
        await getCCAndItsTypeUtil.getListOfCCAndItsType();
        await leftNavigationPage.selectEstimatesFromLeftNav();
        await createEstimateUtil.createNewEstimate();
        await estimateGridPage.rightClickOnItemDescriptionColumnHeader();
        await estimateGridPage.clickContextMenuOption(0);
    });

    afterAll(async () => {
        await estimateGridPage.clickInsertColumnModalCancelButton();
        await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Verify the flat list of fields that are displayed at the top of the insert column modal", async () => {
        expect(await estimateGridPage.getTheFlatListOfWBSAndCostTypesFields()).toEqual(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields);
    });

    it("Test02 - WBS section should contain the list of online WBS type code and name fields sorted in ascending order", async () => {
        await estimateGridPage.expandAllWBSAndCostTypesSectionHeaders();
        expect(await estimateGridPage.getFieldsListedUnderWBSCostTypeHeader(jsonEstimateGridData.costTypesAndWBSFields.wbsFieldsHeaderText)).toEqual(WBSGlobals.onlineWBSTypeCodeAndDesList)
    });

    it("Test03 - Make sure that the appropriate fields are displayed under each cost type section", async () => {
        expect(await estimateGridPage.isAppropriateFieldsDisplayedUnderEachCostType()).toBe(true);
    });
});