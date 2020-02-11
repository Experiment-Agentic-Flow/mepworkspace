import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { CreateNewCostLibraryUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { ProfileIconGlobals } from "../../globals/profile-icon-global";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewCostLibraryUtil = new CreateNewCostLibraryUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const jsonProfileData = require('../../profile-icon/testData/data.json');
const jsonCostLibraryCardsData = require('../testData/data.json')

describe("Cost library tile - Newly created CL State Validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await createNewCostLibraryUtil.createNewCostLibrary();
  });

  afterAll(async () => {
    await itemsPage.clickBreadCrumb();
  });

  it("Test01 - Make sure that the newly created cost library is marked offline by default", async () => {
    await itemsPage.clickBreadCrumb();
    expect(await costLibraryCardsPage.isNewCostLibraryIsInOffline()).toBe(true);
  })

  it("Test02 - Owner of the cost library should be the one who created the cost library and not the one who modified it", async () => {
    expect(await costLibraryCardsPage.ownerNameVerification()).toBe(jsonProfileData.Profile.NameHint + ProfileIconGlobals.userName);
  })

  it("Test03 - Verify the moremenu content of cost library which is marked offline", async () => {
    expect(await costLibraryCardsPage.getMoreOptionsText()).toEqual(jsonCostLibraryCardsData.libraryMoreMenu.offline);
  })

  it("Test04 - Clicking on a cost library tile should take the user to the respective cost library page", async () => {
    await costLibraryCardsPage.clickCLCard();
    expect(await itemsPage.getBreadCrumbCLNameText()).toBe(CLCreationGlobals.costLibraryName);
  })

});