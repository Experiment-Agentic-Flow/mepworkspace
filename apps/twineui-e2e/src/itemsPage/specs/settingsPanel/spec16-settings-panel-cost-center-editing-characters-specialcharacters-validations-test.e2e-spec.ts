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

const jsonCommon = require('../../../common/testData/data.json');

describe("Cost center edit bar allowed characters check", () => {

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

  it("Test01 - Leading and trailing spaces should be trimmed by editing the cost center field", async () => {
    await itemsPage.doubleClickCostCenterChip(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.leadingTrailingSpace, protractor.Key.ENTER);
    await browser.sleep(6000);
    expect(await itemsPage.getCostCenterChipTextGearPanel(1)).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test02 - Cost center when edited should accept alphanumeric characters", async () => {
    await itemsPage.doubleClickCostCenterChip(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(30, "alphanumericCharacters"));
    expect(await itemsPage.isCCEditBarBlueInColor()).toBe(true);
  });

  it("Test03 - Cost center when edited should accept all the special characters", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    expect(await itemsPage.isCCEditBarBlueInColor()).toBe(true);
  });

});
