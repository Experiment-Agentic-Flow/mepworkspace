import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { browser, protractor } from "protractor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCommon = require('../../common/testData/data.json');

describe("Max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Cost category name field has to accept upto 35 characters", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.input35Characters);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Cost category name field must be no more than 35 characters long", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.input200Characters);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string for cost category field when the user tries to add characters beyond the max limit", async () => {
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test04 - ADD button should be in the disabled state when there is a max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost category fields should be in the disabled state until the user rectifies the max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test06 - All the existing cost type dropdowns should be in the disabled state until the user rectifies the max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test07 - Keystroke should be stopped upon reaching the max length plus one in the cost category name field", async () => {
    expect(await costTypeTablePage.isKeystrokeStopsOnReachingMaxLengthPlusOneName()).toBe(true);
  });

  it("Test08 - On clearing the 36th character max length error message has to disappear in the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.TAB);
    expect(costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomBlue()).toBe(false);
  });

  it("Test09 - ADD button should be in the enabled state when the max length error in the cost category name field is rectified", async () => {
    await costTypeTablePage.isSnackbarDisplayed();
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test10 - All the existing cost category fields should be in the enabled state when the user rectifies the max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(true);
  });

  it("Test11 - All the existing cost type dropdowns should be in the enabled state when the user rectifies the max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(true);
  });

})