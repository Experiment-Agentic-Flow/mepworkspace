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

describe("Confirm Remove Cost Center modal validation", () => {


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
  });

  afterAll(async () => {
    await itemsPage.clickConfirmationModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Clicking on \"x\" icon on a cost center chip should display remove confirmation modal", async () => {
    await itemsPage.clickCCChipRemoveIcon(0);
    expect(await itemsPage.isConfirmationModalDisplayed()).toBe(true);
  });

  it("Test02 - Verify the title of Confirm Remove Cost Center modal", async () => {
    expect(await itemsPage.getConfirmationModalTitle()).toBe(jsonItems.settingsPanel.costCenterRemoveConfTitle);
  });

  it("Test03 - Verify the description of Confirm Remove Cost Center modal", async () => {
    expect(await itemsPage.getConfirmationModalDescription(0)).toBe(jsonItems.settingsPanel.costCenterRemoveConfDescription);
  });

  it("Test04 - Verify the label of Confirm Remove Cost Center modal text input label", async () => {
    expect(await itemsPage.getConfirmationModalTextInputLabel()).toBe(jsonItems.settingsPanel.removeLabel);
  });

  it("Test05 - Ok button on the Confirm Remove Cost Center modal should be in the disabled state by default", async () => {
    expect(await itemsPage.isOkRemoveButtonOnConfirmationModalEnabled()).toBe(false);
  });

  it("Test06 - The default cursor should be in the text input area of Confirm Remove Cost Center modal", async () => {
    expect(await itemsPage.isConfirmationModalTextInputBorderBottomBlue()).toBe(true);
  });

});
