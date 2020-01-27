import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { browserWaitUntilVisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

describe("Delete & Duplicate validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode(jsonItems.inputText.itemCode);
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(itemsPage.snackbar, 30000);
    await itemsPage.clickMoreButton(0);
    await itemsPage.getCostCategoryDropdownListItemText();
    expect(await itemsPage.getCostCategoryDropdownListItemText()).toContain(jsonItems.expectedText.duplicateText, jsonItems.expectedText.duplicateText);
  });

  it("Test02 - Item row should be deleted when the user selects delete option from the dropdown", async () => {
    await itemsPage.getItemRowCountBeforeAdditionDeletionDuplication();
    await itemsPage.clickMoreDelete(0);
    expect(await itemsPage.getItemRowCount()).toBe(0);
  });

  it("Test03 - Snackbar should get displayed with UNDO button when the item is deleted", async () => {
    await itemsPage.isSnackBarDisplayed();
    await itemsPage.isSnackbarUndoButtonDisplayed();
    expect(await itemsPage.getSnackbarText()).toContain(jsonItems.expectedText.deleteSnackBarText);
  });

  it("Test04 - Clicking UNDO button will retrieve back the deleted item", async () => {
    await itemsPage.clickSnackBarUndoButton();
    expect(await itemsPage.getItemRowCountAfterAdditionDeletionDuplication()).toBe(1);
  });

  it("Test05 - Verify the item row count when the user duplicates an item", async () => {
    await itemsPage.clickMoreDuplicate(0);
    expect(await itemsPage.getItemRowCountAfterAdditionDeletionDuplication()).toBe(2);
  });

  it("Test06 - Verify whether the data in the previously added item's description is duplicated", async () => {

  });

  it("Test07 - Verify whether previously added item's selected cost type suggestion is duplicated", async () => {

  });

  it("Test08 - Verify whether the data in the previously added item's cost tab is duplicated", async () => {

  });

  it("Test09 - Verify whether the data in the previously added item's cost tab is duplicated", async () => {

  });

});