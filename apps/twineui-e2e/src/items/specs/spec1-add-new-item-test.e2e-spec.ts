import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { browser, protractor } from "protractor";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Add new item validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
  });

  afterAll(async () => {

  });

  it("Test01 - By default, Add item button should be in focussed state", async () => {
    await browser.sleep(7000);
    expect(itemsPage.isAddItemButtonInFocus()).toBe(true);
  });

  it("Test02 - Verify the Add item button text", async () => {
    expect(await itemsPage.getAddItemButtonText()).toBe(jsonItems.expectedText.addItemButtonText);
  });

  it("Test03 - Clicking on Add item button should add a new item row", async () => {
    await browser.sleep(5000);
    await itemsPage.clickAddItemButton();
    await itemsPage.isNewItemRowDisplayed();
    expect(await itemsPage.getItemRowCount()).toBe(1);
  });

  it("Test04 - Verify that the added item row is displayed in expanded state by default", async () => {
    expect(await itemsPage.isItemRowExpanded()).toBe(true);
  });

  it("Test05 - Cursor focus should be on the item code field when the user clicks on add item button", async () => {
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - The user should not be allowed to tab out from the Item code field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Verify the error string thrown for mandatory field", async () => {
    expect(itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test08 - Verify that item row count does not increase when the user tries to add another line item before saving the existing one", async () => {
    expect(await itemsPage.getItemRowCountAfterAdditionDeletionDuplication()).toBe(1);
  });

  it("Test09 - On accessing the more button of a newly created row should display only Delete option", async () => {
    await itemsPage.clickMoreButton(0);
    expect(itemsPage.getMoreMenuItems()).not.toContain(jsonItems.expectedText.duplicateText);
  });
});