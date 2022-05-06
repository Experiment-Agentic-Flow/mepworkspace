import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Delete all the existing cost libraries", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
  });

  it("Test01 - The user should be able to delete all the existing cost libraries except the Sample Cost Library", async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    expect(await costLibraryCardsPage.getCLCardsCount()).toBe(1);
  });

  it("Test02 - Ensure the presence of Sample Cost Library", async () => {
    expect(await costLibraryCardsPage.isSampleCostLibraryDisplayed()).toBe(true);
  });

});