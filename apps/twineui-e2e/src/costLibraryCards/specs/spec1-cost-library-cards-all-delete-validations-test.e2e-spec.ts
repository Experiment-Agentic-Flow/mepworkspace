import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Cost library tile - Delete all Existing Cost Library", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {

  });

  it("Test01 - The user should be able to delete all the existing cost libraries except the Sample Cost Library", async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    expect(await costLibraryCardsPage.retrieveCount()).toBe(1);
  });

});