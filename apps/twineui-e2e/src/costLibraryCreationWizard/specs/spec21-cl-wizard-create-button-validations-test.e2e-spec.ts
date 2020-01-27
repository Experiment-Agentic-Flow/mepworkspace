import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const itemsPage = new ItemsPage();

describe("Editing the Cost Center chip maximum character", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await itemsPage.clickBreadCrumb();
  });

  it("Test01 - Ensure that the create button is enabled state", async () => {
    await costLibraryCreationPage.getCostLibraryName();
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(true);
  });

  it("Test02 - Clicking the create button should create the cost library", async () => {
    await costLibraryCreationPage.clickCostLibraryCreateButton();
    await browserWaitUntilVisibilityOf(itemsPage.costLibraryNameBreadCrumb, CostLibraryCreationPage.timeout);
    expect(await itemsPage.getBreadCrumbText()).toBe(CLCreationGlobals.costLibraryName.toUpperCase());
  });
});