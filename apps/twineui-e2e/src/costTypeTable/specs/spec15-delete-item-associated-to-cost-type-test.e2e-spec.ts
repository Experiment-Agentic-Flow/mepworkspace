import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { ItemsPage } from "../../items/pages/items.page";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsGlobals } from "../../globals/items-global";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();
const itemsPage = new ItemsPage();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Verify the cost category associated to item can be deleted", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.createACostCategory();
    await costTypeTablePage.getExistingCostCategoryNameOfLastOne();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await costTypeTablePage.methodToCreateCostLibrary(); 
    await costTypeTablePage.methodToCreateItem();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the last cost category is displayed in the drop down list of cost category in items page", async () => {
    await costTypeTablePage.verifyTheCostCategoryIsAvailableInTheDropdown();
    expect(await ItemsGlobals.costCategoryDropdownListItem).toContain(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  it("Test02 - Assign a cost category to an item", async () => {
    await costTypeTablePage.assignCostCategoryToAnItem();
    expect(await itemsPage.getCostCategoryComboBoxText(1)).toBe(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  it("Test03 - Verify that cost category can be deleted even if it's in use by CL items", async () => {
    await costTypeTablePage.deleteCostCategoryWhichUsedByCLItems();
    expect(await CostTypeTableGlobals.costCategoryNameList).not.toContain(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  it("Test04 - Ensure the deleted CC is displayed in the existing CL item dropdown", async () => {
    await costTypeTablePage.existingCLItemWillHaveDeletedCC();
    expect(await ItemsGlobals.costCategoryDropdownListItem).toContain(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  it("Test05 - Ensure the deleted CC is not displayed in the new CL item dropdown", async () => {
    await costTypeTablePage.newCLItemWillNotHaveDeletedCC();
    expect(await ItemsGlobals.costCategoryDropdownListItem).not.toContain(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  // it("Test05 - Verify that the deleted cost category will available in the drop down list for duplicated item in CL ", async () => {
    
  // });



})