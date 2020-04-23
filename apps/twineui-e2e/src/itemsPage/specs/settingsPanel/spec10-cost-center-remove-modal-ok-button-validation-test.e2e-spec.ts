import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CostLibraryCardsPage } from "../../../costLibraryCards/pages/cost-library-cards.page";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Gear panel cost center modal remove button validation", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
    await itemsPage.clickCostCenterToggle();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4));
    await itemsPage.getTypeCostCenterTextInputFieldValue();
    await itemsPage.clickCostCenterModelOkButton();
    await itemsPage.clickChipRemoveIcon(1);
  });

  afterEach(async () => {
    await itemsPage.clickCostCenterModelCancelButton();
    await itemsPage.clickChipRemoveIcon(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Ok button on the remove cost center should not be enabled upon typing something other than 'remove'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.specialCharacters);
    await expect(itemsPage.isOkButtonOnAddRemoveCostCenterModalEnabled()).toBe(false);
  });

  it("Test02 - Ok button on the remove cost center should not be enabled upon entering a empty string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys("     ");
    await expect(itemsPage.isOkButtonOnAddRemoveCostCenterModalEnabled()).toBe(false);
  });

  it("Test03 - Ok button on the remove cost center should only be enabled upon entering 'remove'", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove, protractor.Key.TAB);
    await expect(itemsPage.isOkButtonOnAddRemoveCostCenterModalEnabled()).toBe(true);
  });

  it("Test04 - Type remove text input field should be case insensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove.toString().toUpperCase(), protractor.Key.TAB);
    await expect(itemsPage.isOkButtonOnAddRemoveCostCenterModalEnabled()).toBe(true);
  });

  it("Test05 - Leading and trailing spaces should be trimmed from type remove text input field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.removeWithLeadingTrailingSpace, protractor.Key.TAB);
    await itemsPage.getTypeCostCenterTextInputFieldValue();
    await expect(ItemsPageGlobals.costCenterChipText).toBe(jsonCommon.textInput.remove);
  });

  it("Test06 - Clicking the Ok button after typing 'remove' into the type remove text input field should remove the cost center", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove);
    await itemsPage.clickCostCenterModelOkButton();
    await browser.sleep(3000);
    await expect(itemsPage.getCostCenterStatus()).toBe(jsonItems.settingsPanel.multiDimesionalPricingToggleDisable);
  });

});
