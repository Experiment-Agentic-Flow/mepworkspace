import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

describe("New item row validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on Add item button should add a new item row", async () => {
    await itemsPage.clickAddItemButton();
    expect(await itemsPage.isNewItemRowDisplayed()).toBe(true);
  });

  it("Test02 - Cursor focus should be on the item code field when the user clicks on add item button", async () => {
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Verify whether new item row that gets added gets displayed in expanded state by default", async () => {
    expect(await itemsPage.isNewItemRowDisplayedInExpandedState()).toBe(true);
  });

  it("Test04 - User cannot add another new item without giving any value in the mandatory field on a new line item", async () => {
    expect(await itemsPage.retrieveItemRowCountBeforeAdditionDeletionDuplication()).toBe(true);
  });

  it("Test05 - On accessing the more button of a newly created row should display only Delete option", async () => {
    await itemsPage.clickMoreButtonOfNewlyAddedItemRow();
    await itemsPage.getDropDownListItemTextOfNewlyAddedItemRow();
    expect(itemsPage.getDropDownListItemTextOfNewlyAddedItemRow()).not.toContain(jsonItems.expectedText.duplicateText);
  });
});