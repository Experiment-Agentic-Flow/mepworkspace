import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Description allowed characters validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - Leading and trailing spaces entered into the description field should get trimmed ", async () => {
    await itemsPage.enterNewDescription(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getDescriptionText()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Description field should accept alphanumeric characters ", async () => {
    await itemsPage.clearTheDescriptionField(0);
    await itemsPage.enterNewDescription(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Description field should accept special characters ", async () => {
    await itemsPage.clearTheDescriptionField(0);
    await itemsPage.enterNewDescription(jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue()).toBe(true);
  });

});