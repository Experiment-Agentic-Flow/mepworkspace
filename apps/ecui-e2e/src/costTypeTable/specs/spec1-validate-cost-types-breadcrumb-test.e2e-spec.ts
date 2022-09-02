import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

describe("Validate cost types breadcrumb", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Clicking the COST TYPES breadcrumb should take the user to system level tables", async () => {
    await costTypeTablePage.clickBreadcrumb();
    expect(await systemLevelTablePage.isCostTypesRowExpanded()).toBe(true);
  });

})