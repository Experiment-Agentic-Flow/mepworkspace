import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');


describe("More menu validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable()
    await costTypeTablePage.createACostCategory();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Newly added row should contain only delete option under more menu", async () => {
    await costTypeTablePage.clickNewlyAddedMoreButton();
    expect(await costTypeTablePage.getMoreButtonListInNewlyAddedRow()).toBe(jsonCostTypeTableData.expectedText.moreMenu[1]);
    await costTypeTablePage.clickNewlyAddedDeleteOption();
  });

  it("Test02 - Verify the more menu content of an existing cost category row", async () => {
    await costTypeTablePage.clickExistingMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).toBe(jsonCostTypeTableData.expectedText.moreMenu);
    await costTypeTablePage.clickExistingDeleteOption(0);
  });

  it("Test03 - Verify the more menu content of the last existing cost category row", async () => {
    await costTypeTablePage.deleteAllExistingCostCategory();
    await costTypeTablePage.clickExistingMoreButton(0);
    expect(await costTypeTablePage.getMoreButtonListInExistingRow(0)).toBe(jsonCostTypeTableData.expectedText.moreMenu[0]);
  });

})