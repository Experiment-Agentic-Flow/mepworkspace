import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browserWaitUntilVisibilityOf } from "../../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe("Item code allowed characters validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces entered into the item code field should get trimmed ", async () => {
    await itemsPage.enterNewItemCode(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.getItemCode(0)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Item code field should accept alphanumeric characters ", async () => {
    await itemsPage.editItemCode(0, generateUniqueName(30, "alphanumericCharacters"));
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test03 - Item code field should accept all the special characters ", async () => {
    await itemsPage.editItemCode(0, jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });
});