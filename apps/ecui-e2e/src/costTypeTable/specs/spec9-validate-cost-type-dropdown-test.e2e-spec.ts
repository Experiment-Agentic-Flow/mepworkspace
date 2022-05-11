import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Cost type dropdown validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.deleteAllExistingCostCategory();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.enterCostCategoryNameForNewRow();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Pressing the tab key from the cost category name field should shift the tab focus to cost type dropdown", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isNewlyAddedCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Ensure that cost type list is displayed upon clicking on the cost type dropdown", async () => {
    await costTypeTablePage.clickNewlyAddedRowCostTypeDropDown();
    expect(await costTypeTablePage.isNewlyAddedCostTypeDropdownListDisplayed()).toBe(true);
  });

  it("Test03 - Verify the cost type dropdown list items", async () => {
    expect(await costTypeTablePage.getCostTypeListItems()).toEqual(jsonCostTypeTableData.expectedText.costTypeListItems);
  });

  it("Test04 - User should be able to select a cost type upon clicking", async () => {
    await costTypeTablePage.selectDesiredCostType(jsonCostTypeTableData.expectedText.costTypeListItems[1], 1);
    expect(await costTypeTablePage.getCostTypeValue(1)).toBe(jsonCostTypeTableData.expectedText.costTypeListItems[1]);
  });

  it("Test05 - Ensure that snackbar is displayed after selecting the cost type from the cost type dropdown", async () => {
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

  it("Test06 - After defining the cost type field respective cost type Icon should get displayed in the line item", async () => {
    expect(await costTypeTablePage.getCostTypeIcon()).toBe(jsonCostTypeTableData.expectedText.equipmentAttributeText);
  });

  it("Test07 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await costTypeTablePage.getCostTypeIcon()).toBe(jsonCostTypeTableData.expectedText.equipmentAttributeText);
  });

  it("Test08 - The user should be allowed to change the type of the cost category which is not currently being referenced by any of the cost library items", async () => {
    await costTypeTablePage.editExistingCostType(jsonCostTypeTableData.expectedText.costTypeListItems[0], 1);
    expect(await costTypeTablePage.isCantChangeCostTypeModalDisplayed()).toBe(false);
  });
})