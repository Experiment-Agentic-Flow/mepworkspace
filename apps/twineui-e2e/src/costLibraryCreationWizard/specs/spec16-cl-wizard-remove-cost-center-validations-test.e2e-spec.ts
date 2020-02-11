import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

describe("Remove Cost Center Chips Validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
  });

  beforeEach(async () => {
    await costLibraryCreationPage.addNewCC();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should be able to remove a cost center by clicking on the delete icon of the respective cost center chip", async () => {
    await costLibraryCreationPage.removeACostCenterChip(0);
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test02 - Ensure that the user is able to remove a cost center chip by clearing the respective cost center's text while editing", async () => {
    await costLibraryCreationPage.doubleClickCostCenterChip(0);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE, protractor.Key.ENTER);
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

});
