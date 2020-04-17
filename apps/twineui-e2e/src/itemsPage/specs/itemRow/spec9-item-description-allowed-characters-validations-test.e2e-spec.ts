import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();

const jsonCommon = require('../../../common/testData/data.json');

describe("Description allowed characters validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Description field should accept alphanumeric characters ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - Description field should accept all the special characters ", async () => {
    await itemsPage.editDescription(0, jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Leading and trailing spaces entered into the description field should get trimmed ", async () => {
    await itemsPage.editDescription(0, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getDescriptionText(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test04 - Make sure that the description field allows duplications", async () => {
    await itemsPage.addItem(0);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.expectedText.leadingTrailingSpace);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });
});