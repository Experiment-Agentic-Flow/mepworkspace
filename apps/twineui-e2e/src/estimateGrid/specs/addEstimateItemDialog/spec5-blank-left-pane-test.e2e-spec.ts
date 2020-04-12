import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { EstimateGridPage } from "../../pages/estimate-grid.page";
import { CostLibraryCardsPage } from "../../../costLibraryCards/pages/cost-library-cards.page";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { RemoveCostCenterOrWBS } from "../../../itemsPage/utils/remove-cost-center-wbs-chip-from-settings-panel-of-a-library-helper.util";
import { CLCardsGlobals } from "../../../globals/cost-library-cards-global";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPage } from "../../../itemsPage/pages/items-page.page";
import { WBSGlobals } from "../../../globals/wbs-global";
import { async } from "q";
import { ItemsPageGlobals } from "../../../globals/items-page-global";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();
const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();

describe("Deleted cost center and its impact in the CL dropdown", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(2, 2, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await costLibraryCardsPage.getListOfOnlineLibraries();
    await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(WBSGlobals.wbsName);
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - WBS dropdown list should not contain WBS removed from the settings panel of a Cost Library", async () => {
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costCenterTextInputBar);
    expect(await estimateGridPage.isNoWBSAvailableForTheSelectedCLDisplayed()).toBe(true);
  });

});