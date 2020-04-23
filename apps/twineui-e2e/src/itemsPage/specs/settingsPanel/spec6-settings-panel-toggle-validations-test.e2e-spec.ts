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

describe("Gear panel toggle validations", () => {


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

  it("Test01 - By default, Cost library sharing toggle should be in offline state", async () => {
    expect(itemsPage.getsettingsPanelCLSharingToggleStatus()).toBe(jsonItems.settingsPanel.costLibrarySharingToggleOffline);
  });

  it("Test02 - Clicking on Cost library sharing toggle should enable the toggle", async () => {
    await itemsPage.clickTableSharingToggle();
    expect(itemsPage.getsettingsPanelCLSharingToggleStatus()).toBe(jsonItems.settingsPanel.costLibrarySharingToggleOnline);
  });

  it("Test03 - Verify whether change in status is reflected on the cost library tile in libraries page", async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await browser.sleep(2000);
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(true);
  });

  it("Test04 -  Clicking on Cost library sharing toggle should disable the toggle", async () => {
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.clickGearIcon();
    await itemsPage.clickTableSharingToggle();
    await browser.sleep(2000);
    expect(itemsPage.getsettingsPanelCLSharingToggleStatus()).toBe(jsonItems.settingsPanel.costLibrarySharingToggleOffline);
  });

  it("Test05 - Verify whether change in status is reflected on the cost library tile in libraries page", async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await browser.sleep(3000);
    expect(await costLibraryCardsPage.isStatusOfANewlyCreatedCLOnline()).toBe(false);
  });

});
