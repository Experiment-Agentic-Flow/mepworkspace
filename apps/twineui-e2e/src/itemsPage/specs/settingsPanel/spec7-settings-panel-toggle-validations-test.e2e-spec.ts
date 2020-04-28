import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CLCreationGlobals } from "../../../globals/cost-library-creation-global";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CostLibraryCardsPage } from "../../../costLibraryCards/pages/cost-library-cards.page";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const navigateToCLUtil = new NavigateToCLUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Gear panel cost library sharing toggle validations", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - By default, Cost library sharing toggle should be in the disabled state", async () => {
    expect(itemsPage.isCLSharingToggleDisabled()).toBe(true);
  });

  it("Test02 - Clicking the cost library sharing toggle should enable library sharing", async () => {
    await itemsPage.clickTableSharingToggle();
    expect(itemsPage.isCLSharingToggleEnabled()).toBe(true);
  });

  it("Test03 - Making a cost library online in the settings panel should also get reflected in the cost library tile", async () => {
    await itemsPage.clickBreadCrumb();
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(true);
  });

  it("Test04 - Clicking the cost library sharing toggle should disable library sharing", async () => {
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.clickGearIcon();
    await itemsPage.clickTableSharingToggle();
    expect(itemsPage.isCLSharingToggleDisabled()).toBe(true);
  });

  it("Test05 - Making a cost library online in the settings panel should also get reflected in the cost library tile", async () => {
    await itemsPage.clickBreadCrumb();
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(false);
  });

});
