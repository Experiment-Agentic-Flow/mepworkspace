import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("User cant change ct referenced by cl item", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await createNewLibraryUtil.createNewLibraryAndAssignACostCategoryToAnItem();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - User should not be allowed to change the type which is currently being referenced by a CL item", async () => {
    await costTypeTablePage.editExistingCostType(jsonCostTypeTableData.expectedText.costTypeListItems[0]);
    expect(await costTypeTablePage.isCantChangeCostTypeModalDisplayed()).toBe(true);
    await costTypeTablePage.clickCantChangeCostTypeModalOkButton();
  });


})