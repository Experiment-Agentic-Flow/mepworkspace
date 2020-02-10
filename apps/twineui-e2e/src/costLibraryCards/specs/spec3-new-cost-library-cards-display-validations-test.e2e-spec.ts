import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { CreateNewCostLibraryUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewCostLibraryUtil = new CreateNewCostLibraryUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Cost library tile - Order of creation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await createNewCostLibraryUtil.createNewCostLibrary();
  });

  afterAll(async () => {

  });

  it("Test01 - Cost lbrary tiles has to be displayed in the order of creation", async () => {
    await itemsPage.clickBreadCrumb();
    expect(await costLibraryCardsPage.createdCLDisplayedUnderCostLibrarySection()).toBe(CLCreationGlobals.costLibraryName);
  })

});