import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { browser, protractor } from "protractor";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const navigateToCLUtil = new NavigateToCLUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Deleting a cost category which is in use by a CL item and its impact", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    await costTypeTablePage.getCostCategoryNameList();
    await costTypeTablePage.clickBreadcrumb();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
  });

  afterAll(async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  it("Test01 - Ensure that deleting a CC which is associated to a CL item has no impact on the CL item to which it is associated", async () => {
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toEqual([CostTypeTableGlobals.costCategoryName]);
  });

  it("Test02 - Ensure that deleting a CC which is associated to a CL item has no impact on the existing CL item's CC dropdown to which it is associated", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(ItemsPageGlobals.costCategoryDropdownListItems).toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test03 - Newly added CL item should not contain the deleted CC in the CC dropdown list", async () => {
    await itemsPage.addItem(0);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(ItemsPageGlobals.costCategoryDropdownListItems).not.toContain(CostTypeTableGlobals.costCategoryName);
  });

  it("Test04 - The deleted CC associated to a CL item has to be pre-populated in the duplicated item row even if the CC no longer exists", async () => {
    await itemsPage.clickExpandCollapseIcon(0);
    await itemsPage.clickMoreDuplicate(0);
    expect(await itemsPage.getCostCategoryComboBoxValue(1)).toEqual([CostTypeTableGlobals.costCategoryName]);
  });
})