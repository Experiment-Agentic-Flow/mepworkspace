import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();

const jsonCostTypeTableData = require('../testData/data.json');


describe("More menu validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToCTT();
    await costTypeTablePage.createACostCategory();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Newly added row should contain only delete option under more menu", async () => {
    await costTypeTablePage.clickNewlyAddedRowMoreButton();
    expect(await costTypeTablePage.getMoreButtonListInNewlyAddedRow()).toBe(jsonCostTypeTableData.expectedText.moreMenu[1]);
    await costTypeTablePage.clickNewlyAddedRowDeleteOption();
  });

  it("Test02 - Verify the more menu content of an existing cost category row", async () => {
    await costTypeTablePage.clickExistingRowMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).toEqual(jsonCostTypeTableData.expectedText.moreMenu);
    await costTypeTablePage.clickExistingRowDeleteOption(0);
  });

  it("Test03 - Verify the more menu content of the last existing cost category row", async () => {
    await costTypeTablePage.deleteAllExistingCostCategory();
    await costTypeTablePage.clickExistingRowMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).toBe(jsonCostTypeTableData.expectedText.moreMenu[0]);
  });

})