import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe("Blank item code validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - The user should not be allowed to tab out from the Item code field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test02 - Verify the error string thrown for mandatory field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - Verify that item row count does not increase when the user tries to add another line item before saving the existing one", async () => {
    await itemsPage.clickAddItemButton();
    expect(await itemsPage.getItemRowCount()).toBe(1);
  });

  it("Test04 - Description field should be in the disabled state until the user enters an item code", async () => {
    expect(await itemsPage.isDescriptionFieldEnabled()).toBe(false);
  });

  it("Test05 - Units dropbox field should be in the disabled state until the user enters an item code", async () => {
    expect(await itemsPage.isUnitsDropboxFieldEnabled()).toBe(false);
  });

  // it("Test06 - Formula dropbox field should be in the disabled state until the user enters an item code", async () => {
  //   expect(await itemsPage.isFormulaDropboxFieldEnabled()).toBe(false);
  // }); 

  it("Test07 - Cost category dropbox field should be in the disabled state until the user enters an item code", async () => {
    expect(await itemsPage.isCostCategoryFieldEnabled()).toBe(false);
  }); 

  it("Test08 - Make sure that the user is able to access other components in the page when there is an error in the item code field", async () => {
    await itemsPage.selectDeselectWBSChip(0);
    expect(await itemsPage.isWBSChipSelected(0)).toBe(false);
  });

})