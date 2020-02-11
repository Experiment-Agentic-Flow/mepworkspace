import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Verify the duplicate functionality", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure more button has only duplicate option when row count is one", async () => {
    await costTypeTablePage.MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne();
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).not.toContain(jsonCostTypeTableData.expectedText.deleteText);
  });

  it("Test02 - Verify the row count is increased by one after duplicating the existing cost category", async () => {
    await costTypeTablePage.editExistingCostCategoryName();
    await costTypeTablePage.verifyTheCountAfterDuplicating();
    expect(await CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
  });  

  it("Test03 - Duplicated cost category should be displayed by mentioning copy of [cost category name]", async () => {
    await costTypeTablePage.verifyTheDetailsOfDuplicatedCostCategory();
    expect(await CostTypeTableGlobals.existingCostCategoryNameOfLast).toBe('Copy of ' + CostTypeTableGlobals.existingCostCategoryName);
  });

  it("Test04 - Duplicated cost category should be displayed with the same cost type value", async () => {
    expect(await CostTypeTableGlobals.existingCostTypeNameLast).toBe(CostTypeTableGlobals.existingCostTypeNameFirst);
  });

  it("Test05 - Verify the row count is increased by one after duplicating the existing duplicated cost category", async () => {
    await costTypeTablePage.verifyTheCountAfterDuplicatingAnAlreadyDuplicatedCostCategory();
    expect(await CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
  }); 

  it("Test06 - Duplicating an already duplicated cost category row should be displayed by mentioning copy [number] of [cost category name]", async () => {
    await costTypeTablePage.verifyTheDetailsOfDuplicatedCostCategory();
    expect(await CostTypeTableGlobals.existingCostCategoryNameOfLast).toBe('Copy 1 of ' + CostTypeTableGlobals.existingCostCategoryName);
  });

  it("Test07 - Duplicated cost category should be displayed with the same cost type value", async () => {
    expect(await CostTypeTableGlobals.existingCostTypeNameLast).toBe(CostTypeTableGlobals.existingCostTypeNameFirst);
  });


})