import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
describe("Editing the Cost Center chip maximum character", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    // await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Ensure that the create button is enabled state", async () => {
    await costLibraryCreationPage.getCostLibraryName();
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });

  it("Test02 - Clicking the create button should create the cost library", async () => {
    await costLibraryCreationPage.clickCostLibraryCreateButton();

  });
});