import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";


const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Item code allowed characters validations", () => {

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

  it("Test01 - Item code field should accept alphanumeric characters ", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Item code field should accept special characters ", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Leading and trailing spaces entered into the item code field should get trimmed ", async () => {
    await itemsPage.enterNewItemCode(0, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await itemsPage.getItemCode(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });
});