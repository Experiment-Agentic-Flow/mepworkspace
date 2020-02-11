import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";

const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check", () => {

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

  it("Test01 - Leading and trailing spaces should be trimmed from the cost category name field", async () => {
    await costTypeTablePage.editCostCategoryName(jsonCommon.textInput.leadingTrailingSpace);
    expect(await CostTypeTableGlobals.costCategoryName).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Cost category name field should accept alphanumeric characters", async () => {
    await costTypeTablePage.clearTheNewlyAddedCostCategoryInputField();
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.inputAlphanumeric);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Cost category name field should accept all the special characters", async () => {
    await costTypeTablePage.clearTheNewlyAddedCostCategoryInputField();
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.specialCharacters);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

});