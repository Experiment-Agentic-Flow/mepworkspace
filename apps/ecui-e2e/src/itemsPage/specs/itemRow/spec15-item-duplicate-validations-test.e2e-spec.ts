import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Item Duplicate validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB);
    await itemsPage.getDescriptionText(0);
    await itemsPage.clickUnitsCombobox(0);
    await itemsPage.assignAnUnit(0);
    await itemsPage.assignUnassignACostCategory(0, 0);
    await itemsPage.getCostCategoryComboBoxValue(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the duplicate option should add a duplicate row", async () => {
    await browser.sleep(3000);
    await itemsPage.clickMoreDuplicate(0);
    expect(await itemsPage.getItemRowCount()).toBe(2);
  });

  it("Test02 - Make sure the duplicated row is in expanded state", async () => {
    expect(await itemsPage.isItemRowExpanded(0)).toBe(true);
  });

  it("Test03 - Verify that snackbar is displayed when duplicating an item row", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB);
    expect(await itemsPage.getSnackbarText()).toBe(jsonItems.snackbar.duplicate);
  });

  it("Test04 - Ensure that the wbs tab information is duplicated upon duplicating an item row", async () => {
    await itemsPage.getWbsTabLabelTexts();
    expect(await ItemsPageGlobals.wbsTabFieldLabeltexts[0]).toBe(itemsPage.getWbsChipText(0));
  });

  it("Test05 - Ensure that the cost type tab information is duplicated upon duplicating an item row", async () => {
    await itemsPage.clickCostsTab();
    expect(await itemsPage.getCostCategoryLabelTexts()).toEqual(ItemsPageGlobals.costCategoryComboboxValue);
  });

  it("Test06 - Ensure that the description is duplicated", async () => {
    await itemsPage.clickExpandCollapseIcon(0);
    expect(await itemsPage.isDescriptionForBothItemsSame(0,1)).toBe(true);
  });

  it("Test07 - Ensure that the units value is duplicated", async () => {
    expect(await itemsPage.isUnitForBothItemsSame(0,1)).toBe(true);
  });

  it("Test08 - Ensure that the cost category value is duplicated", async () => {
    expect(await itemsPage.isCCValueForBothItemsSame(0,1)).toBe(true);
  });

  it("Test09 - Verify whether the user is able edit the description for the duplicated row ", async () => {
    await itemsPage.clickDescriptionField(1);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB);
    expect(await itemsPage.isDescriptionForBothItemsSame(0,1)).toBe(false);
  });

  it("Test10 - Verify whether the user is able to edit the unit field for the duplicated row ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await itemsPage.isUnitForBothItemsSame(1,0)).toBe(false);
  });

  it("Test11 - Verify whether the user is able edit the cost category for the duplicated row ", async () => {
    await itemsPage.clickCostCategoryCombobox(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await itemsPage.isCCValueForBothItemsSame(0,1)).toBe(false);
  });

  it("Test12 - Verify whether the user is able to delete the duplicated row", async () => {
    await itemsPage.clickMoreDelete(1);
    await browser.sleep(3000);
    expect(await itemsPage.getItemRowCount()).toBe(1);
  });

  it("Test13 - User should still stay in the Items page on refreshing the application from the items page", async () => {
    await browser.refresh();
    expect(await itemsPage.getAddItemButtonText()).toBe(jsonItems.buttonText.add);
  });
  
});