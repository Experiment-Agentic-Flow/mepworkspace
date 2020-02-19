import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";


const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonCommon = require('../../common/testData/data.json');

describe("Item code allowed characters validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - Leading and trailing spaces entered into the item code field should get trimmed ", async () => {
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getItemCode(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Item code field should accept alphanumeric characters ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Item code field should accept special characters ", async () => {
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });
});