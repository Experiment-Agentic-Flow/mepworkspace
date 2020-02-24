import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostTypeTablePage } from "../pages/cost-type-table.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { protractor } from "protractor/built/ptor";
import { browser } from "protractor";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonCostTypeTableData = require('../testData/data.json');

describe("Validate cc name by giving previously deleted cc name", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.deleteAllExistingCostCategory();
    await createNewLibraryUtil.createNewLibraryAndAssignACostCategoryToAnItem();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
  });

  beforeEach(async () => {
    await costTypeTablePage.deleteNewlyAddedCostCategory();
    await costTypeTablePage.clickAddButton();
  })

  afterAll(async () => {
    await costTypeTablePage.clickBreadcrumb();
    await systemLevelTablePage.collapseCostTypes();
  });

  it("Test01 - Upon adding a cost category with the name of the previously deleted cost category which is currently being referenced by a CL item, the type of the newly added cost category should get reverted back to the previously deleted cost category's type when the user tries to select anything else from type drop down", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow(CostTypeTableGlobals.costCategoryName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    expect(await costTypeTablePage.getCostTypeValue(1)).toBe(jsonCostTypeTableData.expectedText.equipment);
  });

  it("Test02 - When the user tries to change the existing cost category name(which is not associated with any of the CL items) with the name of the previously deleted cost type which is currently being referenced by a cost library item, the type of the existing cost category should be populated with the deleted cost category's type", async () => {
    await costTypeTablePage.enterCostCategoryNameForNewRow();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await costTypeTablePage.editExistingRowCostCategoryName(CostTypeTableGlobals.costCategoryName);
    expect(await costTypeTablePage.getCostTypeValue(1)).toBe(jsonCostTypeTableData.expectedText.equipment);
  });


})