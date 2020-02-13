import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Cost category More-Delete", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable()
    await costTypeTablePage.createACostCategory();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - User should be able to delete a newly added cost category row which is not yet saved", async () => {
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    expect(await costTypeTablePage.isNewlyAddedCostCategoryRowDisplayed()).toBe(false);
  });

  it("Test02 - User should be able to delete an existing cost category row", async () => {
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    expect(await costTypeTablePage.getCostCategoryNameList()).not.toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test03 - Snackbar should be displayed upon deleting an existing cost category", async () => {
     expect(await costTypeTablePage.getSnackBarText()).toBe(jsonCostTypeTableData.snackBarText.costCategoryDeleted);
  });

  it("Test04 - Clicking Undo from the snackbar should restore the deleted cost category", async () => {
    await costTypeTablePage.clickUndo();
    expect(await costTypeTablePage.getCostCategoryNameList()).toContain(CostTypeTableGlobals.costCategoryName);
  });

  xit('Test05 - Verify that the user is able to delete all the existing cost categories except one', async () => {
    await costTypeTablePage.deleteAllExistingCostCategory();
    expect(await costTypeTablePage.getCostTypeTableRowCount()).toEqual(1);
  });



})