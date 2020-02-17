import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { browser } from "protractor";

const costLibraryCardsPage = new CostLibraryCardsPage();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();

describe("Cost library tile - Order of creation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.clickBreadCrumb();
  });

  afterAll(async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
  });

  it("Test01 - Cost library cards has to be displayed in the order of creation", async () => {
    await browser.sleep(3000);
    await console.log(CLCreationGlobals.costLibraryName);
    expect(await costLibraryCardsPage.getNewlyCreatedCLNameFromLibrariesLandingPage()).toBe(CLCreationGlobals.costLibraryName);
  });

  it("Test02 - Last modified CL should not top the list of cost library cards", async () => {
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.clickBreadCrumb();
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(1);
    expect(await costLibraryCardsPage.getNewlyCreatedCLNameFromLibrariesLandingPage()).toBe(CLCreationGlobals.costLibraryName);
  });

});