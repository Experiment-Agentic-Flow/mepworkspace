import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser, ProtractorBrowser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Cost center edit bar duplicate validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    await costLibraryCreationPage.addACoupleOfCCChips();
    await costLibraryCreationPage.getCostCenterChipText(0);
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Double clicking on a cost center chip should change the respective cost center to display its edit state", async () => {
    await costLibraryCreationPage.doubleClickCostCenterChip(0);
    expect(await costLibraryCreationPage.isCCEditBarBlueInColor()).toBe(true);
  });

  it("Test02 - Upon editing the cost center chips duplicate cost center names are not allowed", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await costLibraryCreationPage.doubleClickCostCenterChip(1);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.sleep(5000);
    await browser.driver.switchTo().activeElement().sendKeys(CLCreationGlobals.costCenterChipText, protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCCEditBarRedInColor()).toBe(true);
  });

  it("Test03 - Verify the duplicate error string in the cost center edit bar when the user tries to add a duplicated cost center chip", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCLCreationData.errorString.duplicateCCName);
  });

  it("Test04 - Create button should be in the disabled state when there is a duplication in the cost center name field upon editing a cost center chip", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test05 - Upon editing the cost center chips should be case insensitive", async () => {
    // await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    // await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(CLCreationGlobals.costCenterChipText.toLocaleLowerCase(), protractor.Key.TAB);
    expect(await costLibraryCreationPage.isCCEditBarRedInColor()).toBe(true);
  });

  it("Test06 - Make sure that the create button still remains to be in the disabled state when there is a duplication error in cost center edit bar", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test07 - On entering a valid cost center name duplicate error message should disappear from the cost center edit bar", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.DELETE);
    await browser.sleep(3000);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4));
    expect(await costLibraryCreationPage.isCCEditBarBlueInColor()).toBe(true);
  });

  it("Test08 - Make sure that the create button is enabled once the user rectifies the duplicate error in cost center edit bar", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
