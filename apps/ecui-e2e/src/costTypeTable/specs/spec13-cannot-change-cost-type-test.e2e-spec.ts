import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Cannot change cost type", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.deleteAllExistingCostCategory();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
  });

  afterAll(async () => {
    await costTypeTablePage.clickCantChangeCostTypeModalOkButton();
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - User should not be allowed to change the cost type of a cost category which is currently being referenced by a CL item", async () => {
    await costTypeTablePage.editExistingCostType(jsonCostTypeTableData.expectedText.costTypeListItems[0], 1);
    expect(await costTypeTablePage.isCantChangeCostTypeModalDisplayed()).toBe(true);
  });


})