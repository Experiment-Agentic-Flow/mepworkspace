import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { generateRandomDecimalValue, generateUniqueName } from "../../../common/utils/name-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');


describe("cost center chip min&max length validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that cost center name field has no min length restrictions", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.sleep(3000)
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(1), protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(1)).toBe(true);
  });

  it("Test02 - Cost center name field should accept only 30 characters ", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.sleep(3000)
    await itemsPage.costCenterTextBox.sendKeys(generateUniqueName(30), protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(2)).toBe(true);
  });

  it("Test03 - Cost center name field must accept no more than 30 characters long", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.sleep(3000)
    await itemsPage.costCenterTextBox.sendKeys(generateUniqueName(40));
    await browser.sleep(3000)
    expect(await itemsPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonItems.errorString.maxLength30char);
  });

  it("Test05 - On clearing the 31st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });
});