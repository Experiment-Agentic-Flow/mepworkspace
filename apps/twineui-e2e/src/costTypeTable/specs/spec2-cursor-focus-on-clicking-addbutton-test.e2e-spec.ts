import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";


const costTypeTablePage = new CostTypeTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const jsonCostTypeTableData = require('../testData/data.json');

describe("On clicking ADD button new row should be added with cursor focus being in cost category field", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteUndefinedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, ADD button should be in enabled state", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

  it("Test02 - On clicking ADD button new row should be added", async () => {
    await costTypeTablePage.clickOnAddButton();
    await browser.sleep(3000)
    expect(await costTypeTablePage.getRowCountOfCostTypeTable()).toBeGreaterThan(1);
  });

  it("Test03 - By default cursor focus should be in cost category input field", async () => {
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test04 - ADD button should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - Existing cost category should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isExistingCostCategorriesEnabled()).toBe(false);
  });

  it("Test06 - Existing cost type should be in the disabled state until the user defines both the cost category and cost type", async () => {
    expect(await costTypeTablePage.isExistingCostCategorriesEnabled()).toBe(false);
  });


})