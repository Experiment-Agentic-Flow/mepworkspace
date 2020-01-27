import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("On defining both the fields, cost category row should saved with displaying the snack bar ", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.enterUniqueCostCategoryName();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteNewlyAddedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - On tab out of the cost category field, focus should shift to cost type field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costTypeTablePage.isCostTypeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Ensure that cost type list is displayed on clicking the cost type dropdown", async () => {
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    expect(await costTypeTablePage.isNewlyAddedCostTypeDropdownListDisplayed).toBeTruthy();
  });

  it("Test03 - Item selected from the dropdown list should populate in the cost type field", async () => {
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
    expect(await costTypeTablePage.getCostTypeName()).toBe(jsonCostTypeTableData.expectedText.equipment);
  });

  it("Test04 - Snack bar should displayed after the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isSnackbarDisplayed()).toBe(true);
  });

  it("Test05 - ADD button should be in the enabled state after the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  xit("Test06 - get date modified time", async () => {
    await costTypeTablePage.getDateModified();
  });

 
})