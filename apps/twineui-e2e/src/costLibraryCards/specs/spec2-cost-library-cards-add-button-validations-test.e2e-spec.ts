import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { browser } from "protractor";

const costLibraryCardsPage = new CostLibraryCardsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();

describe("Cost library tile - Add Cost Library Button Validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {

  });

  it("Test01 - Verify that the Add Cost Library Button is enable state", async () => {
    expect(await costLibraryCardsPage.isAddCostLibraryButtonDisplayed()).toBe(true);
  });

  

});