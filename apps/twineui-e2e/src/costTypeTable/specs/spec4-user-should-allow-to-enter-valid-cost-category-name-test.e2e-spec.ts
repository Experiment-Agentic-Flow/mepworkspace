import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browserWaitUntilElementIsClickable } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';

const costTypeTablePage = new CostTypeTablePage();
const jsonCostTypeTableData = require('../testData/data.json');
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();

describe("User should be allowed to enter a valid cost category name", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteNewlyAddedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });


  it("Test01 - On clicking ADD button new row should be added", async () => {
    await browser.sleep(3000)
    await costTypeTablePage.clickAddButton();
    expect(await costTypeTablePage.getRowCountOfCostTypeTable()).toBeGreaterThan(1);
  });

  it("Test02 - Enter a valid cost category name", async () => {
    await costTypeTablePage.enterUniqueCostCategoryName();
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - ADD button should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test04 - On tab out of the cost category field, error should not display in cost category field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    // await CostTypeTablePage.timeout;
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(false);
  });


})