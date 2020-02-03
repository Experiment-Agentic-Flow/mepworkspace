import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";
import { browser } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');

describe("System Level Table expand/collapse validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });
   
  afterAll(async () => {

  });

  it("Test01 - Clicking the expand/collapse icon on the Cost Types header row should expand the cost types row", async () => {
    await browser.sleep(3000);
    await systemLevelTablePage.expandCostTypes();
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(true);
  });

  it("Test02 - Clicking the expand/collapse icon on the Cost Types header row should collapse the menu if it is in the expanded state", async () => {
    await systemLevelTablePage.collapseCostTypes();
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(false);
  });

  it("Test03 - Clicking the expand/collapse icon on the Units header row should expand the units row", async () => {
    await systemLevelTablePage.expandUnits();
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(true);
  });

  it("Test04 - Clicking the expand/collapse icon on the Units header row should collapse the menu if it is in the expanded state", async () => {
    await systemLevelTablePage.collapseUnits();
    expect(await systemLevelTablePage.isUnitsRowExpanded()).toBe(false);
  });

  it("Test05 - Clicking the expand/collapse icon on the WBS header row should expand the wbs row", async () => {
    await systemLevelTablePage.expandWBS();
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(true);
  });

  it("Test06 - Clicking the expand/collapse icon on the WBS header row should collapse the menu if it is in the expanded state", async () => {
    await systemLevelTablePage.collapseWBS();
    expect(await systemLevelTablePage.isWBSRowExpanded()).toBe(false);
  });

});