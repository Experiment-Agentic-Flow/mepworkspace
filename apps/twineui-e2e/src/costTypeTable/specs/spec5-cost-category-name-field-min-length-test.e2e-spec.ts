import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const costTypeTablePage = new CostTypeTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const jsonCommon = require('../../common/testData/data.json');



describe("Cost category name min length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDownListItem(1);
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - On entering single character, Error message for minimum length has to be displayed", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.singleChar);
   // await costTypeTablePage.enterCostCategoryNameForMin(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the min length error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test03 - Ensure that the add button is disabled when there is a min length error in the name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - All the existing cost category fields should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test05 - All the existing cost type dropdowns should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test06 - Ensure that the min length error message is retained until the user enters the third character", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.singleChar);
   // await costTypeTablePage.enterCostCategoryNameForMin(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Verify the min length error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test08 - Ensure that the add button is disabled when there is a min length error in the name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test09 - All the existing cost category fields should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(false);
  });

  it("Test10 - All the existing cost type dropdowns should be in the disabled state until the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(false);
  });

  it("Test11 - As soon as the user enters the third character error message displayed for minimum length has to disappear", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(jsonCommon.textInput.singleChar);
  //  await costTypeTablePage.enterCostCategoryNameForMin(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostCategoryFieldBorderBottomRed()).toBe(false);
  });

  it("Test12 - Ensure that the add button is enabled when there is a no min length error in the name field", async () => {
    await costTypeTablePage.isSnackbarDisplayed();
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test13 - All the existing cost category fields should be in the enabled state when the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostCategoryFieldsEnabled()).toBe(true);
  });

  it("Test14 - All the existing cost type dropdowns should be in the enabled state when the user defines the newly added cost category", async () => {
    expect(await costTypeTablePage.isAllTheExistingCostTypeComboBoxesEnabled()).toBe(true);
  });
  
});