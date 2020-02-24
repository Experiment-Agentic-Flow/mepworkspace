import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { ItemsPage } from "../../items/pages/items.page";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsGlobals } from "../../globals/items-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const navigateToCLUtil = new NavigateToCLUtil();

describe("Impact of cc delete to existing and newly added cl item", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await createNewLibraryUtil.createNewLibraryAndAssignACostCategoryToAnItem();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    await costTypeTablePage.getCostCategoryNameList();
    await costTypeTablePage.clickBreadcrumb();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Ensure that deleting a CC which is associated to a CL item has no impact on the CL item to which it is associated", async () => {
    expect(await itemsPage.getCostCategoryComboBoxText(1)).toBe(CostTypeTableGlobals.costCategoryName);
  });

  it("Test02 - Ensure that deleting a CC which is associated to a CL item has no impact on the existing CL item's CC dropdown to which it is associated", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsGlobals.costCategoryDropdownListItem).toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test03 - The CC associated to a CL item has to be pre-populated in the duplicated item row as well even if the CC no longer exists", async () => {
    await costTypeTablePage.duplicateTheNewlyAddedItemRow(0);
    expect(await itemsPage.getCostCategoryComboBoxText(1)).toBe(CostTypeTableGlobals.costCategoryName);
  });

  it("Test04 - The CC associated to a CL item should be available in the duplicated item row's CC dropdown even if the CC no longer exists", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsGlobals.costCategoryDropdownListItem).toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test05 - Newly added CL item should not contain the deleted CC in the CC dropdown list", async () => {
    await costTypeTablePage.methodToCreateItem();
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsGlobals.costCategoryDropdownListItem).not.toContain(CostTypeTableGlobals.costCategoryName);
  });


})