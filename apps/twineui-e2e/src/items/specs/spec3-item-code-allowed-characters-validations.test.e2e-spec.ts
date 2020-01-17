import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Item code field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - By default, item code field should have watermark text", async () => {
    await itemsPage.isNewItemRowDisplayed();
    expect(await itemsPage.itemCodeInputText.getAttribute("placeholder")).toBe(jsonItems.expectedText.itemCodePlaceholder);
  });

  // it("Test02 - As soon as the user starts typing text in the item code field, existing watermark text should be replaced by the input entered", async () => {

  // });

  it("Test03 - Leading and trailing spaces entered into the item code field should get trimmed ", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getItemCode()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test04 - Make sure that Item code field has no min length restrictions", async () => {
    await itemsPage.clickAddItemButton();
    await itemsPage.enterNewItemCode(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed()).toBe(false);
  });

  it("Test05 - Item code field should accept only 30 characters ", async () => {
    await itemsPage.clearTheItemCodeField();
    await itemsPage.enterNewItemCode(jsonCommon.textInput.input30Characters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Item code field must be no more than 30 characters long", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.singleChar);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test07 - Verify the max length error string", async () => {
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);

  });

  it("Test08 - On clearing the 31st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test09 - Item code field should accept alphanumeric characters ", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test10 - Item code field should accept special characters ", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test11 - Item should get created once the user entering value in the mandatory field and hits TAB", async () => {
    await itemsPage.clearTheItemCodeField();
    await itemsPage.enterNewItemCode();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isSnackBarDisplayed()).toBe(true);  });

  it("Test12 - Verify the text displayed in snackbar after an item is created", async () => {
    expect(await itemsPage.getItemSnackbarText()).toContain(jsonItems.expectedText.itemAddedSnackBarText);
  });
});