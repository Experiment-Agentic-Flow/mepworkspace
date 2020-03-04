import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToCTT } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToCTT = new NavigateToCTT();
const costTypeTablePage = new CostTypeTablePage();
const systemLevelTablePage = new SystemLevelTablePage();

describe("Add new cost category row", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToCTT.navigateToCTT();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });


  it("Test01 - Clicking the add button should add a new row", async () => {
    expect(await costTypeTablePage.isNewlyAddedCostCategoryRowDisplayed()).toBe(true);
  });

  it("Test02 - Enter a valid cost category name", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow();
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - ADD button should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - Snackbar should be displayed after defining the newly added row", async () => {
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

})