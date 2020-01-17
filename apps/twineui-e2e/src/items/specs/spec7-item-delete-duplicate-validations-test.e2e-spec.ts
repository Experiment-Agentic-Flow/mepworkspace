import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

describe("Duplicate item code validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode();
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await itemsPage.clickMoreButtonOfAnItemRow();
    await itemsPage.getDropDownListItemTextOfNewlyAddedItemRow();
    expect(await itemsPage.getDropDownListItemTextOfNewlyAddedItemRow()).toContain(jsonItems.expectedText.duplicateText, jsonItems.expectedText.duplicateText);
  });

  it("Test02 - Item row should be deleted when the user selects delete option from the dropdown", async () => {
    await itemsPage.clickDeleteOptionUnderMoreButton();
    expect(await itemsPage.isNewItemRowDisplayed()).toBe(false);
  });

  it("Test03 - Snackbar should get displayed with UNDO option when the item is deleted", async () => {
    await itemsPage.isSnackBarDisplayed();
    expect(await itemsPage.isSnackbarUndoButtonDisplayed()).toBe(true);;
  });

  it("Test04 - Verify the snackbar text when an item is deleted", async () => {
    expect(await itemsPage.getItemSnackbarText()).toContain(jsonItems.expectedText.itemDeletedSnackBarText);
  });

});