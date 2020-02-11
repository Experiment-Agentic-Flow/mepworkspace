import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();


describe("Date modified validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable()
     await costTypeTablePage.clickAddButton();
     await costTypeTablePage.enterCostCategoryName();
     await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Ensure that the newly added row is saved with current time and date in the respective date modified field", async () => {
    expect(await costTypeTablePage.isDateModifiedForNewlyAddedCostCategoryDisplayed()).toBe(true);
    await costTypeTablePage.getDateModifiedForNewlyAddedRow();
  });

  it("Test02 - Verify that the respective cost category row is updated with the current time & date in the date modified field upon editing a cost category field", async () => {
    expect(await costTypeTablePage.isDateModifiedForExistingCostCategoryDisplayed()).toBe(true);
    await costTypeTablePage.getDateModifiedForUpdatingCostCategoryField();
  });

  it("Test03 - Verify the duplicated cost category is saved with the current time & date in the respective date modified field", async () => {
    await costTypeTablePage.clickExistingMoreButton(0);
    await costTypeTablePage.clickExistingDuplicateOption(0);
    expect(await costTypeTablePage.isDateModifiedForNewlyAddedCostCategoryDisplayed()).toBe(true);
    await costTypeTablePage.getDateModifiedForUpdatingCostCategoryField();
  });


})