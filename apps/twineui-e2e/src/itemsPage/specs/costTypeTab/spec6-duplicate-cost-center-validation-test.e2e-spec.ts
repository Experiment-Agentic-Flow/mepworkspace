import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');


describe("duplicate cost center vaidation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await itemsPage.addNewCostCenter(1);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });


  // it("Test01- User should not be able to add new new cost center when there is an error message in cost center text field", async () => {
  //   await itemsPage.clickAddCostCenterButton();
  //   await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter1, protractor.Key.ENTER);
  // });

  it("Test01 - Make sure that the duplicate cost center error message is not displayed until the user tabs out of the cost center field", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterName);
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the item code field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - Verify the duplicate cost center error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonItems.errorString.duplicateCostCenter);
  });

  it("Test04 - Cost center name field should be case sensitive", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(ItemsPageGlobals.costCenterName.toLocaleUpperCase(), protractor.Key.ENTER);
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonItems.errorString.duplicateCostCenter);
  });

  it("Test05 - User should not be able to add new new cost center when there is an error message in cost center name field", async () => {
    await itemsPage.retrieveCostCenterChipCountBeforeAdditionDeletion();
    await itemsPage.clickAddCostCenterButton();
    expect(await ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion).toEqual(itemsPage.retrieveCostCenterChipCountAfterAdditionDeletion());
  });

  it("Test06 - User should be allowed to access other components in the page when there is an error message in cost center name field", async () => {
    await itemsPage.clickGearIcon();
    expect(await itemsPage.isSettingsPanelDisplayed()).toBe(true);
  });

  it("Test07 - Duplicate error message should disappear once the user rectifies the error", async () => {
    await itemsPage.clickCostCenterFieldLabelText();
    await itemsPage.clickCostCenterTextBox();
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.inputText.singleNumeric, protractor.Key.ENTER);
    expect(await itemsPage.isCostCenterFieldBorderBottomRed()).toBe(false);
  });
});