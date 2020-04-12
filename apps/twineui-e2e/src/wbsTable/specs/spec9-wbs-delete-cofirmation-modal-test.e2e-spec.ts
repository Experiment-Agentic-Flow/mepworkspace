import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonWBSItemsData = require('../testData/data.json');

describe("WBS Hierarchy Confirm Delete modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(1, 3, 1);
  });

  afterAll(async () => {
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the more menu content", async () => {
    expect(await wbsItemsPage.getWBSHierarchyMoreMenuOptions(0)).toEqual(jsonWBSItemsData.moreMenu.delete);
  });

  it("Test02 - Clicking the more-delete option should display the confirmation modal", async () => {
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
    expect(await wbsItemsPage.isDeleteWBSHierarchyConfModalDisplayed()).toBe(true);
  });

  it("Test03 - Verify the title of Confirm Delete WBS dialog box", async () => {
    expect(await wbsItemsPage.getConfirmDeleteWBSHierarchyModalTitle()).toBe(jsonWBSItemsData.confirmDeleteWBS.title);
  });

  it("Test04 - Verify the description of Confirm Delete WBS dialog box", async () => {
    expect(await wbsItemsPage.getConfirmDeleteWBSHierarchyDialogDescription()).toBe(jsonWBSItemsData.confirmDeleteWBS.description);
  });

  it("Test05 - Verify the type delete text input label on the Confirm Delete WBS dialog box", async () => {
    expect(await wbsItemsPage.getTypeDeleteTextInputLabel()).toBe(jsonWBSItemsData.confirmDeleteWBS.typeDeleteLabel);
  });

  it("Test06 - The default cursor focus should be in the type delete text input field", async () => {
    expect(await wbsItemsPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Delete button on the Confirm Delete WBS dialog box should be in the disabled state by default", async () => {
    expect(await wbsItemsPage.isDeleteButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(false);
  });
});