import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../itemsPage/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Duplicate item code validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0, jsonCommon.textInput.leadingTrailingSpace);
  });

  afterAll(async () => {

  });

  it("Test01 - Make sure that the duplicate Item Code error message is not displayed until the user tabs out of the item code field", async () => {
    await itemsPage.clickAddItemButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.expectedText.leadingTrailingSpace);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the item code field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonItems.errorString.duplicateItemCode);
  });

  it("Test04 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.itemCode1);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });
});