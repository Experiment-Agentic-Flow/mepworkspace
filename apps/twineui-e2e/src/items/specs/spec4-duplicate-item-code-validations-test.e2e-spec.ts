import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { browserWaitUntilVisibilityOf } from "common_e2e_files/utils/browser-wait-helper.util";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Duplicate item code validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode(jsonCommon.textInput.leadingTrailingSpace);
  });

  afterAll(async () => {

  });

  it("Test01 - Make sure that the duplicate Item Code error message is not displayed until the user tabs out of the item code field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(itemsPage.snackbar, 30000);
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode(jsonCommon.expectedText.leadingTrailingSpace);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the item code field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonItems.errorString.duplicateItemCode);
  });

  it("Test04 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await itemsPage.enterNewItemCode(jsonItems.inputText.itemCode);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

});