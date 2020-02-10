import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { CreateNewCostLibraryUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { browser } from "protractor";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewCostLibraryUtil = new CreateNewCostLibraryUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const jsonCostLibraryCardsData = require('../testData/data.json')

describe("Cost library tile - CL Tile Enable and Disable Validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await createNewCostLibraryUtil.createNewCostLibrary();
  });

  it("Test01 - The user can take a Cost Library online anytime by clicking on the Enable Library Sharing option from the more menu ", async () => {
    await itemsPage.clickBreadCrumb();
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    expect(await costLibraryCardsPage.GetCostLibraryAttribute()).toBe(jsonCostLibraryCardsData.libraryStatus.online);
  });

  it("Test02 - The snackbar has to be dispalyed upon selecting Enable Table Sharing option from the more menu", async () => {
    expect(await costLibraryCardsPage.SnackBarDisaplay()).toBe(true);
  });

  it("Test03 - Verify the moremenu content of cost library which is marked online", async () => {
    expect(await costLibraryCardsPage.getMoreOptionsText()).toEqual(jsonCostLibraryCardsData.libraryMoreMenu.online);
  });

  it("Test04 - The user can take a Cost Library offline by clicking on the Disable Library Sharing option from the more menu ", async () => {
    await costLibraryCardsPage.clickCLMoreButton(0);
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    expect(await costLibraryCardsPage.GetCostLibraryAttribute()).toBe(jsonCostLibraryCardsData.libraryStatus.offline);
  });

  it("Test05 - The snackbar has to be dispalyed upon selecting Enable Table Sharing option from the more menu", async () => {
    expect(await costLibraryCardsPage.SnackBarDisaplay()).toBe(true);
  });

  it("Test06 - Verify the moremenu content of cost library which is marked  offline", async () => {
    await browser.sleep(3000);
    expect(await costLibraryCardsPage.getMoreOptionsText()).toEqual(jsonCostLibraryCardsData.libraryMoreMenu.offline);
  });
});