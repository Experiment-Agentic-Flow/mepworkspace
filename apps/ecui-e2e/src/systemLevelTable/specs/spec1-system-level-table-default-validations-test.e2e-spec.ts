import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";

const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("System Level Table Default Validations", () => {
  
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {

  });

  it("Test01 - Verify the section header", async () => {
    expect(await systemLevelTablePage.getSectionHeaderText()).toBe(jsonSystemLevelTableData.expectedText.sectionHeader);
  });

  it("Test02 - By default, Cost Types row should be in the collapsed state", async () => {
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(false);
  });

  it("Test03 - By default, Work Breakdown Structures(WBS) row should be in the collapsed state", async () => {
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(false);
  });

  it("Test04 - By default, Units row should be in the collapsed state", async () => {
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(false);
  });
})