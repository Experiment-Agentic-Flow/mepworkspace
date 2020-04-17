import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";


const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCommon = require('../../../common/testData/data.json');

describe("Item code min&max length validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that item code field has no min length restrictions", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.singleChar, protractor.Key.TAB);
    expect(await itemsPage.isSnackBarDisplayed()).toBe(true);
  });

  it("Test02 - Item code field should accept only 30 characters ", async () => {
    await itemsPage.editItemCode(0, jsonCommon.textInput.input30Characters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Item code field must accept no more than 30 characters long", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.input200Characters, protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonCommon.errorString.maxLength30char);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await itemsPage.isKeystrokeStopOnReachingMaxLengthPlusOneCharInItemCode()).toBe(true);
  });

  it("Test06 - On clearing the 31st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_RIGHT, protractor.Key.BACK_SPACE);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });
});