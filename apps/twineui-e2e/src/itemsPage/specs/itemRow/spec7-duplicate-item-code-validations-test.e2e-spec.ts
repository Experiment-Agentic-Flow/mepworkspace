import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Duplicate item code validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0, generateUniqueName(4, "alphanumericCharacters"));
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate Item Code error message is not displayed until the user tabs out of the item code field", async () => {
    await itemsPage.clickAddItemButton();
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.itemCode);
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the item code field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test03 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getItemCodeErrorString()).toBe(jsonItems.errorString.duplicateItemCode);
  });

  it("Test04 - Item code should be case sensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.itemCode.toLocaleLowerCase(), protractor.Key.ENTER);
    expect(await itemsPage.getSnackbarText()).toBe(jsonItems.snackbar.add);
  });

  it("Test05 - Duplicate error message should disappear once the user rectifies the error", async () => {
    expect(await itemsPage.isItemCodeFieldBorderBottomRed(0)).toBe(false);
  });
});