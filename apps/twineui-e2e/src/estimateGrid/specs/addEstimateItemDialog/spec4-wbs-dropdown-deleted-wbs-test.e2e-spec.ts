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
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3, 0, 0);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await costLibraryCardsPage.getListOfOnlineLibraries();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.clickBreadCrumb();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
  });

  afterAll(async () => {
    await estimateGridPage.clickAddEstDialogCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Left pane should be blank if the user selects a WBS Type header which has got no work breakdowns defined under it", async () => {
    await estimateGridPage.selectACLFromCLDropDownListAddEstItemDialog(CLCreationGlobals.costCenterTextInputBar);
    expect(await estimateGridPage.isLeftPaneBlank()).toBe(true);
  });

  it("Test02 - Even though when there are no work breakdowns defined under a WBS type header it should be listed as on option in the WBS dropdown list for the user to select", async () => {
    expect(await estimateGridPage.getSelectedWBSNameAddEstItemDialog()).toBe(WBSGlobals.wbsName);
  });

  it("Test03 - If the selected CL has items under it then those items should be populated in the middle pane even when the left pane is blank", async () => {
    expect(await estimateGridPage.getACLItemRowCodeDescFromMiddlePane(0)).toBe(ItemsPageGlobals.itemCode);
  });

});