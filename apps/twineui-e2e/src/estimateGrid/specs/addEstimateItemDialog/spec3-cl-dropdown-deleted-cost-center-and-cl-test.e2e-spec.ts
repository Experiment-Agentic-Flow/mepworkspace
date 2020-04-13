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

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const leftNavigationPage = new LeftNavigationPage();
const estimateGridPage = new EstimateGridPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const removeCostCenterOrWBS = new RemoveCostCenterOrWBS();

describe("Deleted cost center and its impact in the CL dropdown", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 3, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await costLibraryCardsPage.getListOfOnlineLibraries();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterEach(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await costLibraryCardsPage.enableLibrarySharingIfTheLibraryIsNotYetShared(1);
  });

  it("Test01 - Make sure that the cost center associated with the cost library is displayed in the CL dropdown list", async () => {
    await estimateGridPage.clickCLDropdownAddEstItemDialog();
    expect(await estimateGridPage.getCLDropdownListItemsAddEstItemDialog()).toEqual(CLCardsGlobals.onlineLibraries);
  });

  it("Test02 - CL dropdown list should not contain the cost center removed from the settings panel of a Cost Library", async () => {
    await removeCostCenterOrWBS.removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(CLCreationGlobals.costCenterTextInputBar);
    await estimateGridPage.navigateToNewlyCreatedEstimateAndClickAddItemsButton();
    await estimateGridPage.clickCLDropdownAddEstItemDialog();
    expect(await estimateGridPage.getCLDropdownListItemsAddEstItemDialog()).not.toContain(CLCreationGlobals.costCenterTextInputBar);
  });

  it("Test03 - Upon making a CL offline it should not be displayed in the CL dropdown", async () => {
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    await estimateGridPage.navigateToNewlyCreatedEstimateAndClickAddItemsButton();
    await estimateGridPage.clickCLDropdownAddEstItemDialog();
    expect(await estimateGridPage.getCLDropdownListItemsAddEstItemDialog()).not.toContain(CLCreationGlobals.costLibraryName);
  });

  it("Test04 - Make sure that deleted CLs are not displayed in the CL dropdown", async () => {
    await costLibraryCardsPage.deleteACostLibrary(0);
    await estimateGridPage.navigateToNewlyCreatedEstimateAndClickAddItemsButton();
    await estimateGridPage.clickCLDropdownAddEstItemDialog();
    expect(await estimateGridPage.getCLDropdownListItemsAddEstItemDialog()).not.toContain(CLCreationGlobals.costLibraryName);
  });
});