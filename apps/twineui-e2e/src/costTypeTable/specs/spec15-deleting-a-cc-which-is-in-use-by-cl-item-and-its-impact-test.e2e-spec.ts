import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { NavigateToCTT } from "../../systemLevelTable/utils/navigation-helper.util";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const navigateToCTT = new NavigateToCTT();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const navigateToCLUtil = new NavigateToCLUtil();

describe("Deleting a cost category which is in use by a CL item and its impact", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToCTT.navigateToCTT();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToCTT.navigateToCTT();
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
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual([CostTypeTableGlobals.costCategoryName]);
  });

  it("Test02 - Ensure that deleting a CC which is associated to a CL item has no impact on the existing CL item's CC dropdown to which it is associated", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems).toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test03 - The deleted CC associated to a CL item has to be pre-populated in the duplicated item row even if the CC no longer exists", async () => {
    await itemsPage.clickMoreDuplicate(0);
    expect(await itemsPage.getCostCategoryComboBoxValue(1)).toEqual([CostTypeTableGlobals.costCategoryName]);
  });

  it("Test04 - The deleted CC associated to a CL item should be available in the duplicated item row's CC dropdown list even if the CC no longer exists", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems).toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test05 - Newly added CL item should not contain the deleted CC in the CC dropdown list", async () => {
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems).not.toContain(CostTypeTableGlobals.costCategoryName);
  });


})