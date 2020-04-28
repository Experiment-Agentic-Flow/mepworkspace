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

describe("Cost Center or Location modal validation", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
  });

  afterAll(async () => {
    await itemsPage.clickConfirmationModalCancelButton();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Multi-dimensional pricing toggle should be in the disabled state when there are no cost centers", async () => {
    expect(await itemsPage.isMultiDimensionalPricingToggleDisabled()).toBe(true);
  });

  it("Test02 - Multi-Dimensional Pricing Enabled modal should be disabled when the user tries to enable the multi dimensional pricing toggle", async () => {
    await itemsPage.clickMultiPricingToggle();
    expect(await itemsPage.isConfirmationModalDisplayed()).toBe(true);
  });

  it("Test03 - Verify the title of Multi-Dimensional Pricing Enabled modal", async () => {
    expect(await itemsPage.getConfirmationModalTitle()).toBe(jsonItems.settingsPanel.multiDimensionalPricingConfModalTitle);
  });

  it("Test04 - Verify the label of Multi-Dimensional Pricing Enabled modal text input label", async () => {
    expect(await itemsPage.getConfirmationModalTextInputLabel()).toBe(jsonItems.settingsPanel.multiPricingConfModalTextInputLabel);
  });

  it("Test05 - Ok button on the Multi-Dimensional Pricing Enabled modal should be in the disabled state by default", async () => {
    expect(await itemsPage.isOkRemoveButtonOnConfirmationModalEnabled()).toBe(false);
  });

  it("Test06 - The default cursor should be in the text input area of Multi-Dimensional Pricing Enabled modal", async () => {
    expect(await itemsPage.isConfirmationModalTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test07 - Verify the description part 1 of Multi-Dimensional Pricing Enabled modal", async () => {
    expect(await itemsPage.getConfirmationModalDescription(0)).toBe(jsonItems.settingsPanel.multiDimensionalPricingConfModalDesc1);
  });

  it("Test08 - Verify the description part 2 of Multi-Dimensional Pricing Enabled modal", async () => {
    expect(await itemsPage.getConfirmationModalDescription(0)).toBe(jsonItems.settingsPanel.multiDimensionalPricingConfModalDesc2);
  });

});
