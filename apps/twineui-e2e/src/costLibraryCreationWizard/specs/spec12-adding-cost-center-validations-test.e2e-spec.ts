import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

describe("Add new cost center validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should be allowed to add new cost center by clicking on the Add new Cost Center/Location option", async () => {
    await costLibraryCreationPage.addNewCC();
    expect(await costLibraryCreationPage.isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(0)).toBe(true);
  });

  it("Test02 - Make sure that the CC bounding box has retained its cursor focus after adding a chip", async () => {
    expect(await costLibraryCreationPage.isCostCenterFieldBorderBottomBlue()).toBe(true);
  });

  it("Test03 - Make sure that the create button is enabled after adding a valid cost center chip", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test04 - The user should be allowed to add new cost center by hitting the enter key after he/she completes typing in a value", async () => {
    await costLibraryCreationPage.addNewCCUsingEnterKey();
    expect(await costLibraryCreationPage.isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(1)).toBe(true);
  });

  it("Test05 - The user should be able to add multiple cost center chips one-at-a-time", async () => {
    await costLibraryCreationPage.addNewCC();
    expect(await costLibraryCreationPage.isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(2)).toBe(true);
  });

});
