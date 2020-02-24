import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

describe("User can delete cc referenced by cl item", () => {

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

  it("Test01 - Verify that cost category can be deleted even if it's in use by CL items", async () => {
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    await costTypeTablePage.getCostCategoryNameList();
    expect(await CostTypeTableGlobals.costCategoryNameList).not.toContain(CostTypeTableGlobals.costCategoryName);
  });


})