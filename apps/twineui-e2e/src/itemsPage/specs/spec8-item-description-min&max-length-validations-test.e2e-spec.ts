import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor, Browser } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

describe("Description max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0, jsonItems.inputText.itemCode1);
  });

  afterAll(async () => {

  });

  it("Test01 - Make sure that description field has no min length restrictions", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar, protractor.Key.TAB);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomRed(0)).toBe(false);
  });

  it("Test02 - Description field should accept only 300 characters ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await itemsPage.enterNewDescription(0, jsonCommon.textInput.input300Characters);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Description field must accept no more than 300 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.input400Characters, protractor.Key.TAB);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomRed(0)).toBe(true);
  }); 

  it("Test04 - Verify the max length error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemDescriptionErrorString()).toBe(jsonCommon.errorString.maxLength300char);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await itemsPage.isKeystrokeStopOnReachingMaxLengthPlusOneCharInItemDescription()).toBe(true);
  });

  it("Test06 - On clearing the 301st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });
});