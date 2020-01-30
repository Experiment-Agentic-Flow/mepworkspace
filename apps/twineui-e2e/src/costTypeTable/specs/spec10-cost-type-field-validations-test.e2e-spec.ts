import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Cost type field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteNewlyAddedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - On tab out of the cost type field, error should display in cost type field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB);
    expect(await costTypeTablePage.isCostTypeFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the error string thrown for cost type field", async () => {
    expect(await costTypeTablePage.getCostTypeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - ADD button should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - Ensure that cost type list is displayed on clicking the cost type dropdown", async () => {
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    expect(await costTypeTablePage.isNewlyAddedCostTypeDropdownListDisplayed).toBeTruthy();
  });

  it("Test05 - Item selected from the dropdown list should populate in the cost type field", async () => {
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
    expect(await costTypeTablePage.getCostTypeNameLast()).toBe(jsonCostTypeTableData.expectedText.equipment);
  });

  it("Test06 - After defining the cost type field respective cost type Icon should be displayed", async () => {
    expect(await costTypeTablePage.getCostTypeIcon()).toBe(jsonCostTypeTableData.expectedText.equipmentAttributeText);
  });

  it("Test07 - ADD button should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

})