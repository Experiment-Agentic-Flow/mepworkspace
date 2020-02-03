import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../itemsPage/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Add new item validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewCLUtil.createNewCL();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
  });

  beforeEach(async () => {
  
  });

  afterAll(async () => {

  });

  it("Test01 - Verify the Add item button text", async () => {
    expect(await itemsPage.getAddItemButtonText()).toBe(jsonItems.expectedText.addItemButtonText);
  });

  it("Test02 - By default, Add item button should be in focused state", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await itemsPage.isNewItemRowDisplayed()).toBe(true);
  });

  it("Test03 - Verify that the added item row is displayed in expanded state by default", async () => {
    expect(await itemsPage.isItemRowExpanded()).toBe(true);
  });

  it("Test04 - Cursor focus should be on the item code field when the user clicks on add item button", async () => {
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test05 - The user should not be allowed to tab out from the Item code field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test06 - Verify the error string thrown for mandatory field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test07 - Verify that item row count does not increase when the user tries to add another line item before saving the existing one", async () => {
    expect(await itemsPage.getItemRowCountAfterAdditionDeletionDuplication()).toBe(1);
  });

  it("Test08 - On accessing the more button of a newly created row should display only Delete option", async () => {
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.getMoreMenuOptions()).not.toContain(jsonItems.dropDownMenu.moreMenuItems[0]);
  });
});