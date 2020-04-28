import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe("Gear panel CL name min length check", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Min length error has to displayed under the CL name field when the user enters single character input and tabs out of CL name field", async () => {
    await itemsPage.editCostLibraryNameGearPanel(generateUniqueName(1));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test02 - Verify the min length error string for CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT);
    expect(await itemsPage.getCLNameErrorStringGearPanel()).toBe(jsonCommon.errorString.minLength3Char);
  });

  it("Test03 - Ensure that the min length error message is retained until the user enters the third character in the CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1), protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test04 - As soon as the user enters the third character min length error message has to disappear from the CL name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ARROW_RIGHT, generateUniqueName(1), protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomWhiteGearPanel()).toBe(true);
  });
});