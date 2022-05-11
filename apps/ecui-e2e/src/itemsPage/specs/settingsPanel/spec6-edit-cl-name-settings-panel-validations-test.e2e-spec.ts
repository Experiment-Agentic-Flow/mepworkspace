import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CostLibraryCardsPage } from "../../../costLibraryCards/pages/cost-library-cards.page";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const costLibraryCardsPage = new CostLibraryCardsPage();
const clName = generateUniqueName(4);

describe("Gear panel duplicate CL name check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.addItem(0);
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking the pencil icon should change the CL name text input area to display its edit status", async () => {
    await itemsPage.clickPencilIconGearPanel();
    expect(await itemsPage.isCLNameFieldBorderBottomBlueGearPanel()).toBe(true);
  });

  it("Test02 - Make sure that the changes made to the cost library name via settings panel gets reflected in breadcrumb", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    await browser.driver.switchTo().activeElement().sendKeys(clName, protractor.Key.TAB);
    await browser.sleep(2000);
    expect(await itemsPage.getBreadCrumbCLNameText()).toBe(clName.toLocaleUpperCase());
  });

  it("Test03 - Make sure the changes made to the CL name via settings panel gets reflected in the breadcrumb too", async () => {
    await itemsPage.clickLibrariesBreadCrumb();
    expect(await costLibraryCardsPage.getNewlyCreatedCLNameFromLibrariesLandingPage()).toBe(clName);
  });

});
