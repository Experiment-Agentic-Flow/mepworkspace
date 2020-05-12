import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { generateRandomDecimalValue } from "../../../common/utils/name-helper.util";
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


describe("cost center chip min&max length validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenter();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that cost center name field has no min length restrictions", async () => {
    await itemsPage.retrieveCostCenterChipCountBeforeAdditionDeletion();
    await itemsPage.clickAddCostCenterButton();
    await itemsPage.costCenterTextBox.sendKeys(generateRandomDecimalValue(1), protractor.Key.TAB);
    expect(ItemsPageGlobals.costCenterChipCountAfterAdditionDeletion).not.toEqual(itemsPage.retrieveCostCenterChipCountBeforeAdditionDeletion());
  });

  it("Test02 - Cost center name field should accept only 30 characters ", async () => {
    await itemsPage.clickAddCostCenterButton();
    await itemsPage.costCenterTextBox.sendKeys(jsonItems.inputText.input30Characters, protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await itemsPage.getCostCenterText(2)).toBe(jsonItems.inputText.input30Characters);
  });

  it("Test03 - Cost center name field must accept no more than 30 characters long", async () => {
    await itemsPage.clickAddCostCenterButton();
    await itemsPage.costCenterTextBox.sendKeys(jsonItems.inputText.input40Characters, protractor.Key.TAB);
    expect(await itemsPage.isErrorDisplayedInCostCenter()).toBe(true);
  });

  it("Test04 - Verify the max length error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await itemsPage.getCostCenterErrorString()).toBe(jsonItems.errorString.maxLength30char);
  });

  it("Test05 - Keystroke should be stopped upon reaching the max length plus one", async () => {
    expect(await itemsPage.isKeystrokeStopOnReachingMaxLengthPlusOneCharInCostCenterField(2)).toBe(true);
  });

  it("Test06 - On clearing the 31st character max length error message has to disappear ", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    expect(await itemsPage.isErrorDisplayedInCostCenter()).toBe(false);
  });
});