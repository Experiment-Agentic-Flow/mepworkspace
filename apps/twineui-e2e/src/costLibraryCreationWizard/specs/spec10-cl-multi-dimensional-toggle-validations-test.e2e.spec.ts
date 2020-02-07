import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const jsonCLCreationData = require('../testData/data.json');

describe("Multi dimensional pricing toggle validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - By default, enable multi-dimensional pricing toggle should be in the disabled state", async () => {
    expect(await costLibraryCreationPage.isMultiDimensionalPricingToggleEnabled()).toBe(false);
  });

  it("Test02 - The user should be able to enable multi-dimensional pricing toggle by clicking on it", async () => {
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    expect(await costLibraryCreationPage.isMultiDimensionalPricingToggleEnabled()).toBe(true);
  });

  it("Test03 - Make sure that the cost center bounding box is displayed once the toggle is enabled", async () => {
    expect(await costLibraryCreationPage.isCostCenterBoundingBoxDisplayed()).toBe(true);
  });

  it("Test04 - Default cursor focus should be in the cost center bounding box once the toggle is enabled", async () => {
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test05 - Verify that the create button is disabled once the multi-dimensional pricing toggle is enabled", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - The user should be able to disable multi-pricing toggle by clicking on it", async () => {
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    expect(await costLibraryCreationPage.isMultiDimensionalPricingToggleEnabled()).toBe(false);
  });

  it("Test07 - Make sure that the cost center bounding box disappears once the toggle is disabled", async () => {
    expect(await costLibraryCreationPage.isCostCenterBoundingBoxDisplayed()).toBe(false);
  });

  it("Test08 - Verify that the create button is enabled once the multi-dimensional pricing toggle is disabled", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
