import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { browser } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const jsonCostLibraryCardsData = require('../testData/data.json')

describe("CL online/offline validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.clickLibrariesBreadCrumb();
  });

  afterAll(async () => {
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
  });

  it("Test01 - The user can take a Cost Library online anytime by clicking on the Enable Library Sharing option from the more menu ", async () => {
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(true);
  });

  it("Test02 - Verify the moremenu content of a cost library which is marked online", async () => {
    expect(await costLibraryCardsPage.getMoreMenuOptions(0)).toEqual(jsonCostLibraryCardsData.libraryMoreMenu.online);
  });

  it("Test03 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await costLibraryCardsPage.getMoreMenuOptions(0)).toEqual(jsonCostLibraryCardsData.libraryMoreMenu.online);
  });

  it("Test04 - The user can take a Cost Library offline by clicking on the Disable Library Sharing option from the more menu ", async () => {
    await costLibraryCardsPage.clickCLMoreButton(0);
    await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(false);
  });
  
});