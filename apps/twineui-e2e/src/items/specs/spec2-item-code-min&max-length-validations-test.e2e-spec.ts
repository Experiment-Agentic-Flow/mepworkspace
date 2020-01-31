import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";


const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Item code max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await browser.sleep(5000);
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - Make sure that snackbar gets displayed once the new item is saved", async () => {
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getSnackbarText()).toContain(jsonItems.expectedText.addSnackBarText);
  });

  it("Test02 - Item code field should accept only 30 characters ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.input30Characters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Item code field must be no more than 30 characters long", async () => {
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.input31Characters);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await itemsPage.doesKeystrokeStopOnReachingMaxLengthPlusOneCharInItemCode()).toBe(true);
  });

  it("Test06 - On clearing the 31st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });
});