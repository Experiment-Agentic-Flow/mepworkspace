import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Verify the delete functionality", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.createCostCategory();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.enterUniqueCostCategoryName();
    await costTypeTablePage.getExistingCostCategoryName();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the newly added cost category is displayed only with the delete option in the more button", async () => {
    await costTypeTablePage.clickNewlyAddedMoreButton();
    expect(await costTypeTablePage.getMoreButtonListInNewlyAddedRow()).toBe(jsonCostTypeTableData.expectedText.deleteText);
  });

  it("Test02 - Verify the row count is decreased by one after deleting the newly added cost category", async () => {
    await costTypeTablePage.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    await costTypeTablePage.clickNewlyAddedDeleteOption();
    await costTypeTablePage.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    expect(await CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication - 1);
  });

  it("Test03 - Verify the existing cost category is displayed with the delete option in the more button", async () => {
    await costTypeTablePage.clickExistingMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).toContain(jsonCostTypeTableData.expectedText.deleteText);
  });

  it("Test04 - On clicking delete option the existing row should be deleted", async () => {
    await costTypeTablePage.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    await costTypeTablePage.clickExistingDeleteOption(0);
    await costTypeTablePage.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    expect(await CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication - 1);
  });

  it("Test05 - Snack bar should displayed after the user delete the existing cost category and cost type", async () => {
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

  it("Test06 - After clicking Undo in the snackbar the deleted Cost category should be restored", async () => {
    await costTypeTablePage.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    await costTypeTablePage.clickUndo();
    await costTypeTablePage.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    expect(await CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
  });

  it("Test07 - On clicking delete option the existing row should be deleted", async () => {
    await costTypeTablePage.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    await costTypeTablePage.deleteExistingCostCategoryRow(0);
    await costTypeTablePage.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    expect(await CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication - 1);
  });

  it('Test08 - Verify that the user is able to create a new cost category with the name that has been deleted previously', async () => {
    await costTypeTablePage.clickAddButton();
    await browser.driver.switchTo().activeElement().sendKeys(CostTypeTableGlobals.existingCostCategoryName, protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

})