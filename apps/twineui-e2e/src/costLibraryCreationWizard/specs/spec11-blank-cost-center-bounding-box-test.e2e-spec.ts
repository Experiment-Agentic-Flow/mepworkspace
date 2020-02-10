import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

const jsonCommon = require('../../common/testData/data.json');

describe("Blank cost center validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should not be allowed to tab out/click away from the cost center bounding box by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomRed()).toBe(true);
  });

  it("Test02 - Verify the mandatory field error string", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await costLibraryCreationPage.getCostCenterErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test03 - Make sure that the create button is disabled when there is an error in the cost center bounding box", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test04 - User should be allowed to access other components in the page when there is an error message in cost center field", async () => {
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    expect(await costLibraryCreationPage.isSelectedWBSChipBlueInColor(0)).toBe(true);
  });

});
