import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();

describe("Adding cost center validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should be allowed to add new cost center by clicking on the Add new Cost Center/Location option", async () => {
    await costLibraryCreationPage.enableMultiPricingToggle();
    await costLibraryCreationPage.addingANewCCName();
    expect(await costLibraryCreationPage.newlyAddedCostCenterChip(0)).toBe(true);
  });

  it("Test02 - Make sure that the create button is enabled after adding a valid cost center chip", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });

  it("Test03 - The user should be allowed to add new cost center by hitting the enter key once user types in a value", async () => {
    await costLibraryCreationPage.addingANewCCNameByPressingEnterKey();
    expect(await costLibraryCreationPage.newlyAddedCostCenterChip(1)).toBe(true);
  });

  it("Test04 - The user should be able to add multiple cost center chips one-at-a-time", async () => {
    await costLibraryCreationPage.addingANewCCName();
    await costLibraryCreationPage.addingANewCCNameByPressingEnterKey();
    expect(await costLibraryCreationPage.newlyAddedCostCenterChip(3)).toBe(true);
  });

});
