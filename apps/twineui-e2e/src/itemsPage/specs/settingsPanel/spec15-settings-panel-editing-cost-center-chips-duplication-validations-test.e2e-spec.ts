import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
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

describe("Cost center edit bar duplicate validation", () => {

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
    await itemsPage.addCostCenterInContainer();
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await itemsPage.clickConfirmationModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Double clicking on a cost center chip should change the respective cost center to display its edit state", async () => {
    await browser.sleep(1000);
    await itemsPage.doubleClickCostCenterChip(1);
    expect(await itemsPage.isCCEditBarBlueInColor()).toBe(true);
  });

  it("Test02 - Upon editing the cost center chips duplicate cost center names are not allowed", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterOrLocationTextConfModal, protractor.Key.ENTER);
    expect(await itemsPage.isCCEditBarRedInColor()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string in the cost center edit bar when the user tries to add a duplicated cost center chip", async () => {
    await browser.sleep(1000);
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.duplicateCCName);
  });

  it("Test04 - Upon editing the cost center chips should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterOrLocationTextConfModal.toLocaleLowerCase(), protractor.Key.ENTER);
    expect(await itemsPage.isCCEditBarRedInColor()).toBe(true);
  });

  it("Test05 - Verify the duplicate error string in the cost center edit bar when the user tries to add a duplicated case insensitive cost center chip", async () => {
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.duplicateCCName);
  });

  it("Test06 - On entering a valid cost center name duplicate error message should disappear from the cost center edit bar", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4));
    expect(await itemsPage.isCCEditBarBlueInColor()).toBe(true);
  });

});
