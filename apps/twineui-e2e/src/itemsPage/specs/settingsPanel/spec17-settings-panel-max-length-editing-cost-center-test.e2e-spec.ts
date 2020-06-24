import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonCLCreationData = require('../../../costLibraryCreationWizard/testData/data.json')

describe("Max length check upon editing a cost center chip", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
    await itemsPage.clickMultiPricingToggle();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4));
    await itemsPage.getTypeCostCenterOrLocationTextConfModal();
    await itemsPage.clickConfirmationModalOkRemoveButton();
    await itemsPage.addNewCCViaContainer();
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await itemsPage.clickConfirmationModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Upon editing, cost center chip must accept no more than 30 characters", async () => {
    await itemsPage.doubleClickCostCenterChip(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(31));
    expect(await itemsPage.isCCEditBarRedInColor()).toBe(true);
  });

  it("Test02 - Verify the max length error string upon editing a cost center chip", async () => {
    expect(await itemsPage.getSettingsPanelCostCenterErrorString()).toBe(jsonCLCreationData.errorString.maxLength30char);
  });

  it("Test03 - On clearing the 31st character, max length error message has to disappear while editing a cost center chip", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isCCEditBarBlueInColor()).toBe(true);
  });

});
