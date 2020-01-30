import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { browser } from "protractor";

const costLibraryCardsPage = new CostLibraryCardsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Cost library tile - Delete all Existing Cost Library", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {

  });

  it("Test01 - Verify that the user is able to delete all the existing cost libraries expect Sample Cost Library", async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
  });

});