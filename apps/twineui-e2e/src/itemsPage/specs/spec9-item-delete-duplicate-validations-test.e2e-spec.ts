import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";


const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../itemsPage/testData/data.json');

describe("Delete & Duplicate validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewCLUtil.createNewCL();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.itemDescription);
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.assignCostCategory(0);
  });

  afterAll(async () => {

  });

  it("Test01 - Item row should be deleted when the user selects delete option from the dropdown", async () => {
    await itemsPage.clickMoreDelete(0);
    expect(await itemsPage.isSnackBarDisplayed()).toBe(true);
  });

  it("Test02 - Snackbar should get displayed with UNDO button when the item is deleted", async () => {
    await waitForTextToBePresentInElement(this.snackbarText, jsonItems.expectedText.deleteSnackBarText);
    expect(await itemsPage.isSnackbarUndoButtonDisplayed()).toBe(true);
  });

  it("Test03 - Clicking UNDO button will retrieve back the deleted item", async () => {
    await itemsPage.clickSnackBarUndoButton();
    expect(await itemsPage.getItemRowCountAfterAdditionDeletionDuplication()).toBe(1);
  });

  it("Test04 - Verify the item row count when the user duplicates an item", async () => {
    await itemsPage.clickMoreDuplicate(0);
    expect(await itemsPage.getItemRowCountAfterAdditionDeletionDuplication()).toBe(2);
  });

  it("Test05 - Verify whether the data in the previously added item's description is duplicated", async () => {
    expect(await itemsPage.getDescriptionText(0)).toBe(ItemsPageGlobals.itemDescription);
  });

  it("Test06 - Verify whether previously added item's selected cost type suggestion is duplicated", async () => {
    expect(await itemsPage.getCostCategoryComboBoxValue(0)).toBe(ItemsPageGlobals.costCategoryComboboxValue);
  });

  it("Test07 - Verify whether the data in the previously added item's cost tab is duplicated", async () => {
    expect(await itemsPage.getCostTypeRowLabelText(0)).toBe(ItemsPageGlobals.costTypeTabLabel);
  });

  it("Test08 - Verify whether the selected WBS is duplicated", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.itemCode2);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(itemsPage.snackbar, 20000);
    expect(await itemsPage.getWbsTabLabelText(0)).toBe(ItemsPageGlobals.wbsLabel);
  });

});