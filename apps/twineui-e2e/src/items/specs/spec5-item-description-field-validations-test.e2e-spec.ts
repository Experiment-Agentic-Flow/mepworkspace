import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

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
  });

  afterAll(async () => {

  });

  it("Test01 - By default, description field should have watermark text", async () => {
    await itemsPage.isNewItemRowDisplayed();
    await itemsPage.enterNewItemCode();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.itemDescriptionInputText.getAttribute("placeholder")).toBe(jsonItems.expectedText.itemDescriptionPlaceholderText);
  });

  // it("Test02 - As soon as the user starts typing text in the description field, existing watermark text should be replaced by the input entered", async () => {

  // });

  it("Test03 - Leading and trailing spaces entered into the description field should get trimmed ", async () => {
    await itemsPage.enterNewDescription(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getDescriptionText()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test04 - Make sure that description field has no min length restrictions", async () => {
    await itemsPage.clearTheDescriptionField();
    await itemsPage.enterNewDescription(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it("Test05 - Description field should accept only 300 characters ", async () => {
    await itemsPage.clearTheDescriptionField();
    await itemsPage.enterNewDescription(jsonCommon.textInput.input300Characters);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Description field must be no more than 301 characters long", async () => {
    await itemsPage.enterNewDescription(jsonCommon.textInput.singleChar);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Verify the max length error string", async () => {
    expect(await itemsPage.getItemDescriptionErrorString()).toBe(jsonCommon.errorString.maxLength300char);
  });

  it("Test08 - On clearing the 301st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test09 - Description field should accept alphanumeric characters ", async () => {
    await itemsPage.clearTheDescriptionField();
    await itemsPage.enterNewDescription(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test10 - Description field should accept special characters ", async () => {
    await itemsPage.clearTheDescriptionField();
    await itemsPage.enterNewDescription(jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

});