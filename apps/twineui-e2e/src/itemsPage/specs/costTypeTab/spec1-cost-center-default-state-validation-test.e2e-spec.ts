import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Cost Center default state validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify whether cost center displayed in items page match with the one the user added during creation", async () => {
    expect(await itemsPage.getCostCenterChipText(0)).toBe(CLCreationGlobals.costCenterTextInputBar);
  });

  it("Test02 - Verify that the cost center chip added is in enabled state by default ", async () => {
    expect(await itemsPage.verifyCostCenterChipIsInEnabledState(0)).toBe(true);
  });

  it("Test03 - Cost type tab should be in selected state once the user enters an item code", async () => {
    expect(await itemsPage.isCostsTabSelected()).toBe(true);
  });

  it("Test04 - By default, the cost type tab should be blank even when the CL is created with cost center", async () => {
    expect(await itemsPage.isNoCostFieldsDisplayed(0)).toBe(true);
  });

  it("Test05 - Verify the description part 1 of cost type tab when there are no cost centers selected", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.getCostTabDescription(0)).toBe(jsonItems.costTypeTab.noCostCenterAssignedDesc1);
  });

});