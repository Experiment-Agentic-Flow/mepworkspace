import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const jsonCostTypeTableData = require('../testData/data.json');
const jsonSystemLevelTableData = require('../../systemLevelTable/testData/data.json');

describe("Validate cost types breadcrumb", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Clicking the COST TYPES breadcrumb should take the user to system level tables", async () => {
    await costTypeTablePage.clickBreadcrumb();
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(true);
  });

})