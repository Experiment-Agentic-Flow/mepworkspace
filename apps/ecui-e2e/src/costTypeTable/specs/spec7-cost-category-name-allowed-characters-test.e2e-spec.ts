import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe("Allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Leading and trailing spaces should be trimmed from the cost category name field", async () => {
    await costTypeTablePage.editCostCategoryNameNewRow(jsonCommon.textInput.leadingTrailingSpace);
    expect(await CostTypeTableGlobals.costCategoryName).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Cost category name field should accept alphanumeric characters", async () => {
    await costTypeTablePage.clearTheNewlyAddedCostCategoryInputField();
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.inputAlphanumeric);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Cost category name field should accept all the special characters", async () => {
    await costTypeTablePage.clearTheNewlyAddedCostCategoryInputField();
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.specialCharacters);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

});