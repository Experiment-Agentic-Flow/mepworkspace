import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { NavigateToCTT } from "../../systemLevelTable/utils/navigation-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const navigateToCTT = new NavigateToCTT();

describe("Cannot change cost category", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToCTT.navigateToCTT();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToCTT.navigateToCTT();
    await createNewLibraryUtil.createNewCostCategoryAndAssignItToACLItem();
    await navigateToCTT.navigateToCTT();
  });

  afterAll(async () => {
    await costTypeTablePage.clickCantChangeCostCategoryModalOkButton();
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - The user should not be allowed to replace the existing cost category name(which is associated to a cost library item) with the name of the previously deleted cost category which is currently being referenced by a cost library item", async () => {
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    await costTypeTablePage.editExistingRowCostCategoryName(CostTypeTableGlobals.costCategoryName);
    expect(await costTypeTablePage.isCantChangeCostCategoryModalDisplayed()).toBe(true);
  });


})