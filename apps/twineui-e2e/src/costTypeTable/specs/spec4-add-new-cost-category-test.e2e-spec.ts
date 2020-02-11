import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const costTypeTablePage = new CostTypeTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();

describe("Add new cost category row", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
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
    await costTypeTablePage.enterCostCategoryName();
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - ADD button should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - On selecting a cost type ensure that the snackbar is displayed", async () => {
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

})