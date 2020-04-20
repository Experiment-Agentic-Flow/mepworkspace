import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
// "apps/twineui-e2e/src/wbsCreationWizard/utils/create-wbs-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const jsonCommon = require('../../../common/testData/data.json');

describe("Gear panel COST LIBRARIES name blank field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
  });

  beforeEach(async () => {
    await itemsPage.clickExpandCollapseIcon(0);
    await itemsPage.clickGearIcon();
    await browser.sleep(1000);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon clearing the CL name no error message should be displayed", async () => {
    await itemsPage.clearCLNameGearPanel();
    expect(await itemsPage.isCLNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test02 - Previous valid entry should be retained on re-opening the settings panel after clicking away/tabbing out from the settings panel when the CL name field is empty", async () => {
    expect(await itemsPage.getCLNameGearPanel()).toBe(CLCreationGlobals.costLibraryName);
  });

  it("Test03 - The user should not allowed to tab out of the gear panel CL field by leaving it blank", async () => {
    await itemsPage.clearCLNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test04 - Verify the required field error string under the CL name field in the gear panel", async () => {
    await itemsPage.clearCLNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getCLNameErrorStringGearPanel()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - The user should be allowed to access other components in the gear panel when there is an error in the CL name field", async () => {
    await itemsPage.clearCLNameGearPanel();
    await itemsPage.clickTableSharingToggle();
    expect(await itemsPage.isCLTableShared()).toBe(true);
  });

});