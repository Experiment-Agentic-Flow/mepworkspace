import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Cost type dropdown validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.enterCostCategoryName();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Pressing the tab key from cost category name should shift the tab focus to cost type dropdown", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Ensure that cost type list is displayed on clicking the cost type dropdown", async () => {
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    expect(await costTypeTablePage.isNewlyAddedCostTypeDropdownListDisplayed()).toBe(true);
  });

  it("Test03 - Verify the cost type dropdown list items", async () => {
    expect(await costTypeTablePage.getCostTypeListItems()).toEqual(jsonCostTypeTableData.expectedText.costTypeListItems);
  });

  it("Test04 - User should be able to select a cost type", async () => {
    await costTypeTablePage.selectDesiredCostType("Equipment");
    expect(await costTypeTablePage.getCostTypeNameLast()).toBe(jsonCostTypeTableData.expectedText.costTypeListItems[1]);
  });

  it("Test05 - Make sure that the cost type drop down is not displayed after selecting a cost type from the list", async () => {
    expect(await costTypeTablePage.isNewlyAddedCostTypeDropdownListDisplayed()).toBe(false);
  });

  it("Test06 - Ensure snackbar is displayed after selecting the cost type from the cost type dropdown", async () => {
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

  it("Test07 - After defining the cost type field respective cost type Icon should be displayed", async () => {
    expect(await costTypeTablePage.getCostTypeIcon()).toBe(jsonCostTypeTableData.expectedText.equipmentAttributeText);
  });

})