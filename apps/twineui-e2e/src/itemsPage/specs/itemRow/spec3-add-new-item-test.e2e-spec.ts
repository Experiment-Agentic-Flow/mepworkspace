import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Add new item validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - User should be able to add an item", async () => {
    await itemsPage.addItem(0);
    expect(await itemsPage.isAnItemRowExists(ItemsPageGlobals.itemCode)).toBe(true);
  });

  it("Test02 - Description field should be enabled the user enters an item code", async () => {
    expect(await itemsPage.isDescriptionFieldEnabled()).toBe(true);
  });

  it("Test03 - Units dropbox field should be enabled the user enters an item code", async () => {
    expect(await itemsPage.isUnitsDropboxFieldEnabled()).toBe(true);
  });

  // it("Test04 - Formula dropbox field should be enabled the user enters an item code", async () => {
  //   expect(await itemsPage.isFormulaDropboxFieldEnabled()).toBe(true);
  // });

  it("Test05 - Cost category dropbox field should be enabled the user enters an item code", async () => {
    expect(await itemsPage.isCostCategoryFieldEnabled()).toBe(true);
  });

  it("Test06 - Cost type tab should be in selected state once the user enters an item code", async () => {
    expect(await itemsPage.isCostsTabSelected()).toBe(true);
  });
})
