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
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe("Gear panel CL name max length check", () => {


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

  it("Test01 - CL name field has to accept upto 100 characters", async () => {
    await itemsPage.editCostLibraryNameGearPanel(generateUniqueName(100));
    expect(await itemsPage.isCLNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test02 - CL name field must be no more than 100 characters long", async () => {
    await itemsPage.editCostLibraryNameGearPanel(generateUniqueName(110));
    expect(await itemsPage.isCLNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test03 - Verify the max length error string for CL name field", async () => {
    expect(await itemsPage.getCLNameErrorStringGearPanel()).toBe(jsonCommon.errorString.maxLength100char);
  });

  it("Test04 - Upon clearing the 101st character the max length error message has to disappear", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isCLNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

});
