import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser, protractor } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.clickAddButton();
  });

  afterAll(async () => {
    await costTypeTablePage.deleteNewlyAddedRow();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Cost category name field has to accept upto 35 characters", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.input35Characters);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Cost category name field must be no more than 35 characters long", async () => {
    await costTypeTablePage.enterCostCategoryName(jsonCommon.textInput.input200Characters);
    expect(await costTypeTablePage.isCostCategoryFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the max length error string for cost category field", async () => {
    expect(await costTypeTablePage.getNameErrorStringForNewlyAddedCostCategory()).toBe(jsonCommon.errorString.maxLength35char);
  });

  it("Test04 - ADD button should be in the disabled state when there is a max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(false);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one in the cost category name field", async () => {
    expect(await costTypeTablePage.isKeystrokeStopsOnReachingMaxLengthPlusOneName()).toBe(true);
  });

  it("Test06 - On clearing the 36th character max length error message has to disappear in the cost category name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(costTypeTablePage.isCostCategoryFieldBorderBottomBlue()).toBe(true);
  });

  xit("Test07 - Ensure that the ADD button is enabled once the user rectifies the max length error in the cost category name field", async () => {
    expect(await costTypeTablePage.isAddButtonEnabled()).toBe(true);
  });

})