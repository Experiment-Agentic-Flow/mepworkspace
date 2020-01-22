import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const jsonCostTypeTableData = require('../testData/data.json');
const jsonSystemLevelTableData = require('../../systemLevelTable/testData/data.json');

describe("Verify the breadcrumb functionality in cost type table", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {
    await systemLevelTablePage.clickOnCostTypes();
  });

  it("Test01 - Navigate to cost type table", async () => {
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    expect(await costTypeTablePage.getPageHeaderText()).toBe(jsonCostTypeTableData.pageHeaderText.costTypesSystemLevelTable);
  });

  it("Test02 - Verify that clicking COST TYPES breadcrumb it should take the user to libraries landing page with Cost types in expanded state", async () => {
    await costTypeTablePage.clickOnCostTypesBreadCrumb();
    expect(await systemLevelTablePage.getExpandCollapseStatusForCostTypes()).toBe(jsonSystemLevelTableData.expandCollapseIcons.collapseIcon);
  });

})