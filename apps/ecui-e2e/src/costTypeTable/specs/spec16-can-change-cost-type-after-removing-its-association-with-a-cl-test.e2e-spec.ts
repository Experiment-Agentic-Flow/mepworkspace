import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util"; 
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { browser } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Can change cost type after removing its association with cost library", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.deleteAllExistingCostCategory();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.assignUnassignCostCategoryToAnItem(0);
  });

  afterEach(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.selectTheNewlyCreatedCCFromTheDropdown();
  })

  afterAll(async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - The user should be allowed to change the type of the cost category after deselecting the cost category from the CL item to which the respective cost category is associated", async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.editExistingCostType(jsonCostTypeTableData.expectedText.costTypeListItems[0], 1);
    expect(await costTypeTablePage.isCantChangeCostTypeModalDisplayed()).toBe(false);
  });

  it("Test02 - The user should be allowed to change the type of the cost category after deleting a CL item to which the respective cost category is associated", async () => {
    await itemsPage.clickMoreDelete(0);
    await itemsPage.clickLibrariesBreadCrumb();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.editExistingCostType(jsonCostTypeTableData.expectedText.costTypeListItems[4], 1);
    expect(await costTypeTablePage.isCantChangeCostTypeModalDisplayed()).toBe(false);
  });

  it("Test03 - The user should be allowed to change the type of the cost category after deleting a CL tile which is referencing the respective cost category", async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.editExistingCostType(jsonCostTypeTableData.expectedText.costTypeListItems[0], 1);
    expect(await costTypeTablePage.isCantChangeCostTypeModalDisplayed()).toBe(false);
  });

});