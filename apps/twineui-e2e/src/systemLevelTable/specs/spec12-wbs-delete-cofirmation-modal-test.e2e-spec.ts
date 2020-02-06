import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browser, protractor } from "protractor";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("WBS Confirm Delete WBS Hierarchy modal validations", async () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
  });

  afterAll(async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - Clicking the more-delete option should display the confirmation modal only if the respective WBS is not currently being used by a cost library", async () => {
    await systemLevelTablePage.clickWBSMoreDeleteOption(2);
    expect(await systemLevelTablePage.isWBSDeleteConfModalDisplayed()).toBe(true);
  });

  it("Test02 - Verify the title of Confirm Delete WBS Hierarchy dialog box", async () => {
    expect(await systemLevelTablePage.getConfirmDeleteWBSHierarchyDialogTitle()).toBe(jsonSystemLevelTableData.confirmDeleteWBSHierarchy.title);
  });

  it("Test03 - Verify the description of Confirm Delete WBS Hierarchy dialog box", async () => {
    expect(await systemLevelTablePage.getConfirmDeleteWBSHierarchyDialogDescription()).toBe(jsonSystemLevelTableData.confirmDeleteWBSHierarchy.description);
  });

  it("Test04 - Verify the type delete text input label on the Confirm Delete WBS Hierarchy dialog box", async () => {
    expect(await systemLevelTablePage.getTypeDeleteTextInputLabel()).toBe(jsonSystemLevelTableData.confirmDeleteWBSHierarchy.typeDeleteLabel);
  });

  it("Test05 - The default cursor focus should be on the type delete text input field", async () => {
    expect(await systemLevelTablePage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ok button on the Confirm Delete WBS Hierarchy dialog box should be in the disabled state by default", async () => {
    expect(await systemLevelTablePage.isOkButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(false);
  });

});