import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { browser } from "protractor";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();



describe("select / deselect cost center chip validation", () => {

  // Rename this file to Cost center filter

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify that the cost center chip added is in enabled state by default ", async () => {
    expect(await itemsPage.verifyCostCenterChipIsInEnabledState(0)).toBe(true);
  });

  // Move spec 1 to cost center default state validation

  it("Test02 - Verify that the cost center chip displayed has on-hover state ", async () => {
    await browser.sleep(2000);
    expect(await itemsPage.verifyOnHoverStateinSelectedCostCenterChip(0)).toBe(true);
  });

  // Remove spec 2 

  it("Test02 - Verify whether user is able to deselect a cost center chip", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.verifyCostCenterChipIsInDeSelectedState(0)).toBe(true);
  });

  // Revisit this spec file and add suggested cases

  it("Test03 - Verify whether user is able to select a cost center chip", async () => {
    await itemsPage.clickCostCenterChip(0);
    expect(await itemsPage.verifyCostCenterChipIsInSelectedState(0)).toBe(true);
  });

});