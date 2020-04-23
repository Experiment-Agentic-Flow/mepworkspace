import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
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

describe("Gear panel remove WBS modal validation", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
    await itemsPage.clickChipRemoveIcon(0);
  });

  afterAll(async () => {
    await itemsPage.clickCostCenterModelCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking on \"x\" icon on a wbs chip should throw a confirmation box", async () => {
    await expect(itemsPage.isCostCenterConfModalDisplayed()).toBe(true);
  });

  it("Test02 - Verify the title of Remove WBS dialog box", async () => {
    await expect(await itemsPage.getConfirmCostCenterModalTitle()).toBe(jsonItems.settingsPanel.WBSRemoveHeader);
  });

  it("Test03 - Verify the Label of Remove WBS dialog box", async () => {
    await expect(await itemsPage.getConfirmCostCenterLabel()).toBe(jsonItems.settingsPanel.RemoveLabel);
  });

  it("Test04 - Ok button on the Remove WBS dialog box should be in the disabled state by default", async () => {
    expect(await itemsPage.isOkButtonOnAddRemoveCostCenterModalEnabled()).toBe(false);
  });

});
