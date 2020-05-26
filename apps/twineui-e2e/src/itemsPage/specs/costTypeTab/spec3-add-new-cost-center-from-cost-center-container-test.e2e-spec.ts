import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { async } from "q";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const navigateToCLUtil = new NavigateToCLUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();

const ccName1 = generateUniqueName(4);
const ccName2 = generateUniqueName(4);

const jsonItems = require('../../../itemsPage/testData/data.json');


describe("Add new cost center from cost center container", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignACostCategory(0,0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01- User should be able to add a new cost center by hitting ENTER after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(ccName1, protractor.Key.ENTER);
    await browser.sleep(3000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterContainer(ccName1)).toBe(true);
  });

  it("Test02- The newly added CC chip should be in the selected state by default", async () => {
    expect(await itemsPage.isACostCenterChipFilterTurnedOn(1)).toBe(true);
  });

  it("Test03- Verify whether the added cost center chip is displayed in the cost type tab", async () => {
    await itemsPage.getCostCenterText(1);
    const costCategoryLabelTexts = await itemsPage.getCostCategoryLabelTexts();
    expect(await costCategoryLabelTexts[1]).toEqual(ItemsPageGlobals.costCategoryDropdownListItems[0] + " (" + ItemsPageGlobals.costCenterName + ")");
  });

  it("Test04- As soon as the user adds a new cost center, the settings panel should be updated with the newly added CC chip", async () => {
    await itemsPage.clickGearIcon();
    expect(await itemsPage.getCostCenterChipTextGearPanel(1)).toBe(ItemsPageGlobals.costCenterName);
  });

  it("Test05- User should be able to add a new cost center by hitting TAB after he/she completes typing text", async () => {
    await itemsPage.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(ccName2, protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterContainer(ccName2)).toBe(true);
  });

  it("Test06 - When the user adds another new Cost center in addition to the existing cost centers, the Cost type tab should be updated with the newly added CC information", async () => {
    await itemsPage.getCostCenterText(2);
    const costCategoryLabelTexts = await itemsPage.getCostCategoryLabelTexts();
    expect(await costCategoryLabelTexts[2]).toEqual(ItemsPageGlobals.costCategoryDropdownListItems[0] + " (" + ItemsPageGlobals.costCenterName + ")");
  });

});