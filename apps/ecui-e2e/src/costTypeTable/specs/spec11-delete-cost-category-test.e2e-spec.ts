import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";
import { browser } from "protractor";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Cost category More-Delete", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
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
    await browser.sleep(2000);
    expect(await costTypeTablePage.getCostCategoryNameList()).not.toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test03 - Snackbar should be displayed upon deleting an existing cost category", async () => {
     expect(await costTypeTablePage.getSnackBarText()).toBe(jsonCostTypeTableData.snackBarText.costCategoryDeleted);
  });

  it("Test04 - Clicking Undo from the snackbar should restore the deleted cost category in the cost type table", async () => {
    await costTypeTablePage.clickUndo();
    await browser.sleep(1000);
    expect(await costTypeTablePage.getCostCategoryNameList()).toContain(CostTypeTableGlobals.costCategoryName);
  });

  it('Test05 - Verify that the last available cost category cannot be deleted', async () => {
    await costTypeTablePage.deleteAllExistingCostCategory();
    await costTypeTablePage.clickExistingRowMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).not.toContain(jsonCostTypeTableData.expectedText.moreMenu[1]);
  });

})