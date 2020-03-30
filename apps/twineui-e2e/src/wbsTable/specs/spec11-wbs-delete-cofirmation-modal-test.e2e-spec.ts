import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const jsonWBSItemsData = require('../testData/data.json');
const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

describe("WBS Confirm Delete modal Button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    await wbsItemsPage.addMultipleChildrenUnderAParentLevel(1, 3);
  });

  afterAll(async () => {
    await wbsItemsPage.clickModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the more menu content of an WBS line item", async () => {
    expect(await wbsItemsPage.getMoreMenuOptions(0)).toEqual(jsonWBSItemsData.moreMenu.delete);
  }); 

  it("Test02 - Clicking the more-delete option should display the confirmation modal", async () => {
    await wbsItemsPage.clickCLMoreDeleteOption(0);
    expect(await wbsItemsPage.isWbsLineItemDeleteConfModalDisplayed()).toBe(true);
  });

  it("Test03 - Verify the title of Confirm Delete WBS dialog box", async () => {
    expect(await wbsItemsPage.getConfirmDeleteWBSLineItemModalTitle()).toBe(jsonWBSItemsData.confirmDeleteWBS.title);
  });

  it("Test04 - Verify the description of Confirm Delete WBS dialog box", async () => {
    expect(await wbsItemsPage.getConfirmDeleteWBSLineItemDialogDescription()).toBe(jsonWBSItemsData.confirmDeleteWBS.description);
  });

  it("Test04 - Verify the type delete text input label on the Confirm Delete WBS dialog box", async () => {
    expect(await wbsItemsPage.getTypeDeleteTextInputLabel()).toBe(jsonWBSItemsData.confirmDeleteWBS.typeDeleteLabel);
  });

  it("Test05 - The default cursor focus should be in the type delete text input field", async () => {
    expect(await wbsItemsPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Delete button on the Confirm Delete WBS dialog box should be in the disabled state by default", async () => {
    expect(await wbsItemsPage.isDeleteButtonOnTheConfirmDeleteWBSModalEnabled()).toBe(false);
  });
});