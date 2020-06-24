import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { browser } from "protractor";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Item Delete validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the user is able to delete a CL item row which is not yet saved", async () => {
    await itemsPage.clickMoreDelete(0);
    await browser.sleep(5000);
    expect(await itemsPage.getItemRowCount()).toEqual(0);
  });

  it("Test02 - User should be able to delete a saved cost library item row", async () => {
    await itemsPage.addItem(0);
    await itemsPage.clickMoreDelete(0);
    await browser.sleep(5000);
    expect(await itemsPage.getListOfItemCodes()).not.toContain(ItemsPageGlobals.itemCode);
  });

});