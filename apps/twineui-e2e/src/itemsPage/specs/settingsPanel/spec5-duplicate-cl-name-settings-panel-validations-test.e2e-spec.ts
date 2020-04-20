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
import { CostLibraryCardsPage } from "../../../costLibraryCards/pages/cost-library-cards.page";
import { CLCardsGlobals } from "../../../globals/cost-library-cards-global";
import { ItemsPageGlobals } from "../../../globals/items-page-global";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../../../costLibraryCreationWizard/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Gear panel COST LIBRARIES name duplicate validations", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await costLibraryCardsPage.getAnyExistingCLName();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the duplicate CL name error message is not displayed until the user tabs out of the name field", async () => {
    await itemsPage.enterCostLibrarynameGearPanel(CLCardsGlobals.existingCLName);
    expect(await itemsPage.isCLNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test02 - Duplicate check has to be made as soon as the user tabs out of the name field", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test03 -  Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getCLNameErrorStringGearPanel()).toBe(jsonCLCreationData.errorString.duplicateCLName);
  });

  it("Test04 - CL name should be case insensitive", async () => {
    await itemsPage.enterCostLibrarynameGearPanel(CLCardsGlobals.existingCLName.toLocaleUpperCase());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomRedGearPanel()).toBe(true);
  });

  it("Test05 - Verify the duplicate error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getCLNameErrorStringGearPanel()).toBe(jsonCLCreationData.errorString.duplicateCLName);
  });

  it("Test06 - Duplicate error message should disappear upon entering a valid name", async () => {
    await itemsPage.enterCostLibrarynameGearPanel(generateUniqueName(4));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await itemsPage.isCLNameFieldBorderBottomWhiteGearPanel()).toBe(true);
  });

  it("Test07 - Make sure that the changes made to the cost library name via settings panel gets reflected in breadcrumb and cost library tile", async () => {
    await itemsPage.getCostLibraryNameGearPanel();
    await browser.sleep(1000);
    expect(await itemsPage.getBreadCrumbCLNameText()).toBe(ItemsPageGlobals.costLibraryName.toLocaleUpperCase());
  });

});
