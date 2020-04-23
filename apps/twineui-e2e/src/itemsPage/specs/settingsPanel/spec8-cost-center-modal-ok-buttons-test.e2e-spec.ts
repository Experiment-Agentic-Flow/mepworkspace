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

describe("Gear panel cost center modal Ok Button validation", () => {


  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await createNewLibraryUtil.createNewLibraryWithUserDefinedWBS();
    await itemsPage.clickGearIcon();
    await itemsPage.clickCostCenterToggle();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Ok button on the add cost center should only be enabled upon entering valid input", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.leadingTrailingSpace, protractor.Key.TAB);
    await expect(itemsPage.isOkButtonOnAddRemoveCostCenterModalEnabled()).toBe(true);
  });

  it("Test02 - Leading and trailing spaces should be trimmed from type delete text input field", async () => {
    await itemsPage.getTypeCostCenterTextInputFieldValue();
    await expect(ItemsPageGlobals.costCenterChipText).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it("Test03 - Pressing the ok button after typing valid input should displayed new cost center chip in the settings panel", async () => {
    await itemsPage.clickCostCenterModelOkButton();
    await expect(itemsPage.getCostCenterChipText(1)).toBe(ItemsPageGlobals.costCenterChipText);
  });
});
