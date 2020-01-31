import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { ItemsGlobals } from "../../globals/items-global";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

describe("Cost category dropdown field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode(jsonItems.inputText.itemCode);
    await itemsPage.enterNewDescription(jsonItems.inputText.itemDescription);
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on cost category combobox should display the dropbox", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await itemsPage.clickCostCategoryCombobox(0);
    expect(await itemsPage.isCostCategoryComboboxListDisplayed(0)).toBe(true);
  });

  it("Test02 - Clicking again on cost category combobox should collapse the dropbox", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    expect(await itemsPage.isCostCategoryComboboxListDisplayed(0)).toBe(false);
  });

  it("Test03 - Selecting a cost category item from the dropdown list should reflect in cost type tab", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.clickCostCategoryDropdownListItem(0);
    await itemsPage.getCostCategoryDropdownListItemText();
    await browser.actions().mouseMove(itemsPage.costTypeTabLabel).perform();
    expect(this.costTypeTabLabel.get(0).getText()).toContain(ItemsGlobals.costTypeTabLabel);

  });

});