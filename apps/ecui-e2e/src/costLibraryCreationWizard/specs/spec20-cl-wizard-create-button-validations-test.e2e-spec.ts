import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const itemsPage = new ItemsPage();

describe("Cost Library Creation Wizard Create Button Validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.getCostLibraryName();
  });

  afterAll(async () => {
    await itemsPage.clickLibrariesBreadCrumb();
  });

  it("Test01 - Ensure that the create button is the enabled state", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test02 - Clicking the create button should create the cost library", async () => {
    await costLibraryCreationPage.clickCostLibraryCreateButton();
    expect(await itemsPage.getBreadCrumbCLNameText()).toBe(CLCreationGlobals.costLibraryName.toUpperCase());
  });
});