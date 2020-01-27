import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Description max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - Make sure that description field has no min length restrictions", async () => {
    await itemsPage.clearTheDescriptionField(0);
    await itemsPage.enterNewDescription(jsonCommon.textInput.singleChar);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomRed()).toBe(false);
  });

  it("Test02 - Description field should accept only 300 characters ", async () => {
    await itemsPage.clearTheDescriptionField(0);
    await itemsPage.enterNewDescription(jsonCommon.textInput.input300Characters);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Description field must be no more than 301 characters long", async () => {
    await itemsPage.enterNewDescription(jsonCommon.textInput.singleChar);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    expect(await itemsPage.getItemDescriptionErrorString()).toBe(jsonCommon.errorString.maxLength300char);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await itemsPage.doesKeystrokeStopOnReachingMaxLengthPlusOneCharInItemDescription()).toBe(true);
  });

  it("Test06 - On clearing the 301st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

});