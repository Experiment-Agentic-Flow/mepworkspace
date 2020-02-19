import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

describe("Description allowed characters validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0, jsonItems.inputText.itemCode1);
  });

  afterAll(async () => {

  });

  it("Test02 - Description field should accept alphanumeric characters ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.inputAlphanumeric);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Description field should accept special characters ", async () => {
    await itemsPage.enterNewDescription(0, jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemDescriptionFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test01 - Leading and trailing spaces entered into the description field should get trimmed ", async () => {
    await itemsPage.enterNewDescription(0, jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getDescriptionText(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test04 - Make sure description field allows duplications", async () => {
    await browser.sleep(2000);
    await itemsPage.addItem(0, jsonItems.inputText.itemCode2);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.leadingTrailingSpace);
    await itemsPage.clickExpandCollapseIcon(0);
    expect(await itemsPage.compareDuplicateDescriptionValue(0,1)).toBe(true);
  });
});