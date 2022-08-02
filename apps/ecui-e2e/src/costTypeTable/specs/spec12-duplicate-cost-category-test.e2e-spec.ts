import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";
import { browser } from "protractor";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Verify the duplicate functionality", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - More button should contain only duplicate option when the row count is one", async () => {
    await costTypeTablePage.deleteAllExistingCostCategory();
    await costTypeTablePage.clickExistingRowMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).not.toContain(jsonCostTypeTableData.expectedText.moreMenu[1]);
  }); 

  it("Test02 - Duplicated cost category name should contain the prefix 'Copy of'", async () => {
    await costTypeTablePage.editExistingRowCostCategoryName();
    await costTypeTablePage.duplicateExistingCostCategoryRow(0);
    expect(await costTypeTablePage.getExistingCostCategoryName(1)).toBe('Copy of ' + await costTypeTablePage.getExistingCostCategoryName(0));
  });

  it("Test03 - Duplicated cost category's type should be the same as the original", async () => {
    expect(await costTypeTablePage.getCostTypeValue(0)).toBe(await costTypeTablePage.getCostTypeValue(1));
  });

  it("Test04 - Cost category name should contain the prefix Copy 'n' of upon duplicating a duplicated cost category ", async () => {
    await costTypeTablePage.duplicateExistingCostCategoryRow(0);
    expect(await costTypeTablePage.getExistingCostCategoryName(2)).toBe('Copy 1 of ' + await costTypeTablePage.getExistingCostCategoryName(0));
  });

  it("Test05 - Duplication of the duplicated cost category's type should be the same as the original", async () => {
    expect(await costTypeTablePage.getCostTypeValue(0)).toBe(await costTypeTablePage.getCostTypeValue(2));
  });

})