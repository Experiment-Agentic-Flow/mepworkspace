import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";
import { browser } from "protractor";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

describe("Can delete a cost type which is in use by one or more CL items", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.deleteAllExistingCostCategory();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Verify that cost category can be deleted even if it's in use by CL items", async () => {
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    await browser.sleep(1000);
    expect(await costTypeTablePage.getCostCategoryNameList()).not.toContain(CostTypeTableGlobals.costCategoryName);
  });


})