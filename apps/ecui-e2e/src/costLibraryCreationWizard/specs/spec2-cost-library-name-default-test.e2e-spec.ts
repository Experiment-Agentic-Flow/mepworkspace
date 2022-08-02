import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Cost Library name field - Default validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - By default, cost library name field should have the cursor focus", async () => {
    browser.sleep(2000)
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - By default, cost library name field should have a name ", async () => {
    expect(await costLibraryCreationPage.getCostLibraryName()).toContain(jsonCLCreationData.expectedText.defaultCLName);
  });

  it("Test03 - Multi-dimensional pricing toggle should be in the disabled state by default", async () => {
    expect(await costLibraryCreationPage.isMultiDimensionalPricingToggleEnabled()).toBe(false);
  });

  it("Test04 - By default, the create button should be in the enabled state", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });
  
  it("Test05 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    await browser.sleep(3000);
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

});
