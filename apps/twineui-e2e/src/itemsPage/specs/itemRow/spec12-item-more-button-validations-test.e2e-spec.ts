import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("More button validations", () => {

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

  it("Test01 - On accessing the more button of a newly created row which is not yet saved should display only Delete option", async () => {
    expect(await itemsPage.getMoreMenuOptions(0)).not.toContain(jsonItems.dropDownMenu.moreMenuItems[0]);
  });

  it("Test02 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await itemsPage.enterNewItemCode(generateUniqueName(4));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await itemsPage.getMoreMenuOptions(0)).toEqual(jsonItems.dropDownMenu.moreMenuItems);
  });
});