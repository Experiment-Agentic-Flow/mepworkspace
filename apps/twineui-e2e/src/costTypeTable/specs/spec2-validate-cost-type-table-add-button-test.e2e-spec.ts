import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";


const costTypeTablePage = new CostTypeTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const jsonCostTypeTableData = require('../testData/data.json');

describe("Validate cost type table add button", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Clicking the add button should add a new row", async () => {
    await costTypeTablePage.clickAddButton();
    expect(await costTypeTablePage.isNewlyAddedCostCategoryRowDisplayed()).toBe(true);
  });

  it("Test02 - Default cursor focus should be in the cost category text input field", async () => {
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - ADD button should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - All the existing cost category fields should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost type dropdowns should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test06 - All the existing more buttons should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingMoreButtonsEnabled()).toBe(false);
  });

})