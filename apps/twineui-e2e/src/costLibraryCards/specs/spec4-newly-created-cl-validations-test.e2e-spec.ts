import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { UserProfilePage } from "../../userProfile/pages/user-profile.page";
import { UserProfileGlobals } from "../../globals/user-profile-global";
import { NavigateToCLUtil } from "../utils/navigation-helper.util";
import { browser } from "protractor";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const userProfilePage = new UserProfilePage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
// const jsonProfileData = require('../../profile-icon/testData/data.json');
const jsonCostLibraryCardsData = require('../testData/data.json')

describe("Newly created CL Validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.clickBreadCrumb();
  });

  afterAll(async () => {
    await itemsPage.clickBreadCrumb();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await userProfilePage.clickSignOut();
  });

  it("Test01 - Make sure that the newly created cost library is marked offline by default", async () => {
    await browser.sleep(2000);
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(false);
  });

  it("Test02 - Owner of the cost library should be the one who created the cost library", async () => {
    await userProfilePage.getUserName();
    expect(await costLibraryCardsPage.getTheOwnerNameOfNewlyCreatedCL()).toBe(UserProfileGlobals.userName);
  });

  it("Test03 - Verify the moremenu content of a cost library which is marked offline", async () => {
    expect(await costLibraryCardsPage.getMoreMenuOptions(0)).toEqual(jsonCostLibraryCardsData.libraryMoreMenu.offline);
  })

  it("Test04 - Clicking on a cost library tile should take the user to the respective cost library page", async () => {
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    expect(await itemsPage.getBreadCrumbCLNameText()).toBe(CLCreationGlobals.costLibraryName.toLocaleUpperCase());
  });

});