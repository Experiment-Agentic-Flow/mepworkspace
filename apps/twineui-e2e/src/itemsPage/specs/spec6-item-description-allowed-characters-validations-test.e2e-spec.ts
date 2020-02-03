import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";


const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();
const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

describe("Description allowed characters validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewCLUtil.createNewCL();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem();
  });

  beforeEach(async () => {

  });

  afterAll(async () => {

  });

  it("Test01 - Description field should accept alphanumeric characters ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - Description field should accept special characters ", async () => {
    await itemsPage.enterNewDescription(0, jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Leading and trailing spaces entered into the description field should get trimmed ", async () => {
    await itemsPage.enterNewDescription(0, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getDescriptionText(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

});