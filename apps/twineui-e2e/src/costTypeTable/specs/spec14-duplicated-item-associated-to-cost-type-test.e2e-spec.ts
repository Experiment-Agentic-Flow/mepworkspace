import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { ItemsPage } from "../../items/pages/items.page";
import { ItemsGlobals } from "../../globals/items-global";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();
const itemsPage = new ItemsPage();

describe("Verify the duplicated cost category associated to item", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.editExistingCostCategoryName();
    await costTypeTablePage.duplicateExistingCostCategoryRow(0);
    await costTypeTablePage.verifyTheDetailsOfDuplicatedCostCategory();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await costTypeTablePage.methodToCreateCostLibrary(); 
    await costTypeTablePage.methodToCreateItem();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Verify the duplicated cost category is displayed in the drop down list of cost category in items page", async () => {
    await costTypeTablePage.verifyTheCostCategoryIsAvailableInTheDropdown();
    expect(await ItemsGlobals.costCategoryDropdownListItem).toContain(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  it("Test02 - Assign a cost category to an item", async () => {
    await itemsPage.selectDesiredCostType(CostTypeTableGlobals.costCategoryName);
    await itemsPage.clickCostCategoryDropdownListItemLast();
    await itemsPage.clickItemCodeField(0);
    expect(await itemsPage.getCostCategoryComboBoxText(1)).toBe(CostTypeTableGlobals.existingCostCategoryNameOfLast);
  });

  it("Test03 - Verify the duplicate cost category can be associate to an item", async () => {
    await costTypeTablePage.verifyTheCostCategoryAssociatedToItem();
    expect(await costTypeTablePage.isCostTypeChangePopUpDisplayed()).toBeTruthy();
    await costTypeTablePage.clickOKButtonCostTypeChangePopUp();
  });

})