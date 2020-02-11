import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Cost category name field has to accept upto 35 characters", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.input35Characters);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Cost category name field must be no more than 35 characters long", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.input200Characters);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string for cost category field", async () => {
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test04 - ADD button should be in the disabled state when there is a max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost category fields should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test06 - All the existing cost type dropdowns should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test07 - Keystroke should be stopped upon reaching the max length plus one in the cost category name field", async () => {
    expect(await costTypeTablePage.isKeystrokeStopsOnReachingMaxLengthPlusOneName()).toBe(true);
  });

  it("Test08 - On clearing the 36th character max length error message has to disappear in the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.TAB);
    expect(costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(false);
  });

  it("Test09 - ADD button should be in the enable state when there is a no duplicate name error", async () => {
    await costTypeTablePage.isSnackbarDisplayed();
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test10 - All the existing cost category fields should be in the enable state when the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostCategoryFieldsEnabled()).toBe(true);
  });

  it("Test11 - All the existing cost type dropdowns should be in the enable state when the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isExistingCostTypeComboBoxesEnabled()).toBe(true);
  });

})