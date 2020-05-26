import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Duplicate cost center vaidation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addNewCostCenter(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate cost center error message is not displayed until the user tabs out of the cost center field", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterName);
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the cost center text input", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate cost center error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonItems.errorString.duplicateCostCenter);
  });

  it("Test04 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1));
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test05 - Cost center name field should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.BACK_SPACE));
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterName.toLocaleUpperCase(), protractor.Key.ENTER);
    expect(await itemsPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test06 - User should be allowed to access other components in the page when there is an error message in cost center name field", async () => {
    await itemsPage.clickGearIcon();
    expect(await itemsPage.isSettingsPanelDisplayed()).toBe(true);
  });

  it("Test07 - Removing the existing cost center from the settings panel should get rid of the duplicate cost center error", async () => {
    await itemsPage.clickCCChipRemoveIcon(1);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove);
    await itemsPage.clickConfirmationModalOkRemoveButton();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test08 - Editing the existing cost center from the settings panel should get rid of the duplicate cost center error", async () => {
    await itemsPage.getCostCenterText(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(ItemsPageGlobals.costCenterName, protractor.Key.TAB));
    await itemsPage.clickGearIcon();
    await itemsPage.doubleClickCostCenterChip(0);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1), protractor.Key.TAB);
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });
});