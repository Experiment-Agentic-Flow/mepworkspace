import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { browser, protractor } from "protractor";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { async } from "q";
import { BrowserStack } from "protractor/built/driverProviders";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCommon = require('../../common/testData/data.json');

describe("WBS Hierarchy Confirm Delete validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBS(7);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(2, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(2, 3, 1);
  });

  beforeEach(async () => {
    await wbsItemsPage.clickWBSHierarchyMoreButton(0);
    await wbsItemsPage.clickWBSHierarchyMoreDeleteOption(0);
    await browser.sleep(3000);
  });

  afterEach(async () => {
    await browser.sleep(1000);
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalCancelButton();
  })

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Delete button on the Confirm Delete WBS should not be enabled upon typing something other than 'delete'", async () => {
    await browser.sleep(2000);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters , generateUniqueName(2) );
    expect(await wbsItemsPage.isDeleteButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(false);
  });

  it("Test02 - Delete button on the Confirm Delete WBS should not be enabled upon entering a empty string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys("     ");
    expect(await wbsItemsPage.isDeleteButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(false);
  });

  it("Test03 - Delete button on the Confirm Delete WBS should only be enabled upon entering 'delete'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.sleep(5000);
    expect(await wbsItemsPage.isDeleteButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(true);
  });

  it("Test04 - Type delete text input field should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete.toString().toUpperCase());
    await browser.sleep(5000);
    expect(await wbsItemsPage.isDeleteButtonOnTheConfirmDeleteWBSHierarchyModalEnabled()).toBe(true);
  });

  it("Test05 - Leading and trailing spaces should be trimmed from type delete text input field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.deleteWithLeadingTrailingSpace, protractor.Key.TAB);
    expect(wbsItemsPage.getWBSHierarchyDeleteConfModalTypeDeleteTextInputFieldValue()).toBe(jsonCommon.textInput.delete);
  });

  it("Test06 - Clicking the Delete button after typing 'delete' into the type delete text input field should delete the WBS", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.sleep(2000);
    await wbsItemsPage.clickWBSHierarchyDeleteConfModalDeleteButton();
    expect(await wbsItemsPage.retrieveCount()).toBe(3);
  });

  it("Test07 - Pressing the enter key after typing 'delete' into the type delete text input field should delete the WBS Table", async () => {
    await wbsItemsPage.deleteWBSHierarchyByPressingEnterKeyAfterTypingInDeleteText();
    await browser.sleep(2000);
    expect(await wbsItemsPage.retrieveCount()).toBe(0);
  });
});