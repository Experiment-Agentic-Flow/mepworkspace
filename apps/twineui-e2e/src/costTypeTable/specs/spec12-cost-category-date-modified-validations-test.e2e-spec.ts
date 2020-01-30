import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCostTypeTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Date modified validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await costTypeTablePage.clickAddButton();
    await costTypeTablePage.enterUniqueCostCategoryName();
    await costTypeTablePage.clickNewlyAddedCostTypeDropDown();
    await costTypeTablePage.clickNewlyAddedDropdownListItem(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Ensure that the newly added row is saved with current time and date in the respective date modified field", async () => {
    expect(await costTypeTablePage.isDateModifiedForNewlyAddedCostCategoryDisplayed()).toBe(true);
    await costTypeTablePage.getDateModifiedForNewlyAddedRow();
  });

  it("Test02 - Verify that the respective cost category row is updated with the current time & date in the date modified field upon editing a cost category field", async () => {
    expect(await costTypeTablePage.isDateModifiedForExistingCostCategoryDisplayed()).toBe(true);
    await costTypeTablePage.getDateModifiedForUpdatingCostCategoryField();
  });

  it("Test03 - Verify the duplicated cost category is saved with the current time & date in the respective date modified field", async () => {
    await costTypeTablePage.clickExistingMoreButton(0);
    await costTypeTablePage.clickExistingDuplicateOption(0);
    expect(await costTypeTablePage.isDateModifiedForNewlyAddedCostCategoryDisplayed()).toBe(true);
    await costTypeTablePage.getDateModifiedForUpdatingCostCategoryField();
  });


})