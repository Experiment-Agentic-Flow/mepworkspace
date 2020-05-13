import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Add new item validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the Add item button text", async () => {
    expect(await itemsPage.getAddItemButtonText()).toBe(jsonItems.buttonText.addItem);
  });

  it("Test02 - By default, Add item button should be in focused state", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(await itemsPage.isNewItemRowDisplayed()).toBe(true);
  });

  it("Test03 - Verify that the added item row is displayed in expanded state by default", async () => {
    expect(await itemsPage.isItemRowExpanded(0)).toBe(true);
  });

  it("Test04 - Cursor focus should be on the item code field when the user clicks on add item button", async () => {
    expect(await itemsPage.isItemCodeFieldBorderBottomBlue(0)).toBe(true);
  });
  
});