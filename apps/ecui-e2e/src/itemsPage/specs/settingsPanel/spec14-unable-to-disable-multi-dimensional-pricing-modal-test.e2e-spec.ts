import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const jsonItems = require('../../../itemsPage/testData/data.json');

describe("Unable to Disable Multi-Dimensional Pricing validation", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
    await itemsPage.clickMultiPricingToggle();
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4));
    await itemsPage.getTypeCostCenterOrLocationTextConfModal();
    await itemsPage.clickConfirmationModalOkRemoveButton();
    await itemsPage.clickMultiPricingToggle();
  });

  afterAll(async () => {
    await itemsPage.clickUnableToDisableMultiPricingOkButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify the title of Unable to Disable Multi-Dimensional Pricing prompt", async () => {
    expect(await itemsPage.getUnableToDisableMultiPricingTitle()).toBe(jsonItems.settingsPanel.unableToDisableHeader);
  });

  it("Test02 - Verify the description part 1 of Unable to Disable Multi-Dimensional Pricing prompt", async () => {
    expect(await itemsPage.getuUnableToDisableMultiPricingDescription(0)).toBe(jsonItems.settingsPanel.unableToDisableDesc1);
  });

  it("Test03 - Verify the description part 2 of Unable to Disable Multi-Dimensional Pricing prompt", async () => {
    expect(await itemsPage.getuUnableToDisableMultiPricingDescription(1)).toBe(jsonItems.settingsPanel.unableToDisableDesc2);
  });

});
