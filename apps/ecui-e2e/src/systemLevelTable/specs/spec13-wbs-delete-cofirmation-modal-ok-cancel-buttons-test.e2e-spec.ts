import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { browser, protractor } from "protractor";
import { SLTGlobals } from "../../globals/system-level-table-global";
import { WBSGlobals } from "../../globals/wbs-global";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Confirm Delete WBS Hierarchy Modal - OK and CANCEL button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await systemLevelTablePage.clickWBSMoreDeleteOption(2);
  });

  beforeEach(async () => {

  });

  afterEach(async () => {
    await systemLevelTablePage.clickCancelButtonConfirmDeleteWBSHierarchyModal();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await systemLevelTablePage.clickWBSMoreDeleteOption(2);
    // await browser.sleep(2000);
  });

  afterAll(async () => {
    await systemLevelTablePage.clickCancelButtonConfirmDeleteWBSHierarchyModal();
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - Ok button on the Confirm Delete WBS Hierarchy should not be enabled upon typing something other than 'delete'", async () => {
    // await browser.sleep(2000);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await systemLevelTablePage.isOkButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(false);
  });

  it("Test02 - Ok button on the Confirm Delete WBS Hierarchy should not be enabled upon entering a empty string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys("     ");
    expect(await systemLevelTablePage.isOkButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(false);
  });

  it("Test03 - Ok button on the Confirm Delete WBS Hierarchy should only be enabled upon entering 'delete'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    expect(systemLevelTablePage.isOkButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(true);
  });

  it("Test04 - Type delete text input field should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete.toString().toUpperCase());
    expect(systemLevelTablePage.isOkButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(true);
  });

  it("Test05 - Leading and trailing spaces should be trimmed from type delete text input field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.deleteWithLeadingTrailingSpace, protractor.Key.TAB);
    expect(systemLevelTablePage.getTypeDeleteTextInputFieldValue()).toBe(jsonCommon.textInput.delete);
  });

  it("Test06 - Clicking the Ok button after typing 'delete' into the type delete text input field should delete the WBS Table", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await systemLevelTablePage.clickWBSDeleteConfModalOkButton();
    expect(await systemLevelTablePage.getListOfWBSesUnderSystemTables()).not.toContain(WBSGlobals.wbsName);
  });

  it("Test07 - Pressing the enter key after typing 'delete' into the type delete text input field should delete the WBS Table", async () => {
    await systemLevelTablePage.deleteWBSByPressingEnterKeyAfterTypingInDeleteText();
    expect(await systemLevelTablePage.getListOfWBSesUnderSystemTables()).not.toContain(WBSGlobals.wbsName);
  });
})