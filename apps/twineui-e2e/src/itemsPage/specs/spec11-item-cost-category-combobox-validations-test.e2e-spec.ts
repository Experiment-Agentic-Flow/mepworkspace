import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor, Browser } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";


const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonItems = require('../../itemsPage/testData/data.json');
const costTypeTablePage = new CostTypeTablePage();
const leftNavigationPage = new LeftNavigationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const costLibraryCardsPage = new CostLibraryCardsPage();

describe("Cost category dropdown field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await costTypeTablePage.getCostCategoryNameList();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await createNewLibraryUtil.createNewLibraryWithAWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0);
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on cost category combobox should display the dropbox", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    expect(await itemsPage.isCostCategoryComboboxListDisplayed(0)).toBe(true);
  });

  it("Test02 - Make sure all the cost category dropdown list items match the ones in the cost type table", async () => {
    await itemsPage.getCostCategoryDropdownListItemTexts();
    expect(await ItemsPageGlobals.costCategoryDropdownListItems).toEqual(CostTypeTableGlobals.costCategoryNameList);
  });

  it("Test03 - Verify the updation of cost category combobox when the user selects all cost categories", async () => {
    await itemsPage.assignUnAssignAllCostCategories();
    await itemsPage.getCostCategoryComboBoxValue(0);
    expect(await ItemsPageGlobals.costCategoryComboboxValue).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test04 - Make sure cost type tab row labels are displayed in the same order in which cost categories are selected", async () => {
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await ItemsPageGlobals.costsTabFieldLabelTexts).toEqual(ItemsPageGlobals.costCategoryDropdownListItems);
  });

  it("Test05 - Verify the updation of cost category combobox when the user de-selects all cost categories", async () => {
    await itemsPage.assignUnAssignAllCostCategories();
    await browser.sleep(2000);
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toContain(jsonItems.expectedText.costCategoryPlaceholderText);
  });

  it("Test06 - Verify the updation of cost type tab when the user de-selects cost categories", async () => {
    expect(await itemsPage.isCostsTabPlaceholderDisplayed()).toBe(true);
  });

  it("Test07 - Selecting a cost category item from the dropdown list should reflect in cost type tab", async () => {
    await itemsPage.assignUnassignACostCategory(0);
    await itemsPage.getCostCategoryComboBoxValue(0);
    expect(itemsPage.costTypeTabLabel.get(0).getText()).toContain(ItemsPageGlobals.costTypeTabLabel);
  });

  it("Test08 - Deselecting a single cost category should reflect in cost type tab", async () => {
    await itemsPage.assignUnAssignAllCostCategories();
    await itemsPage.getCostsTabFieldLabelTexts();
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toBe(ItemsPageGlobals.costsTabFieldLabelTexts);
  });
});