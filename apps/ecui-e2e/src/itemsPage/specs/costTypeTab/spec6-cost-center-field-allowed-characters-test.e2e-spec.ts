import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { browser, protractor } from "protractor";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { NavigateToCLUtil } from "../../../costLibraryCards/utils/navigation-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const navigateToCLUtil = new NavigateToCLUtil();

const alphanumericCCInput = generateUniqueName(30, "alphanumericCharacters");

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');


describe("Cost Center chip allowed characters check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Leading and trailing spaces entered into the cost center name field should get trimmed ", async () => {
    await itemsPage.clickAddCostCenterButton();
    await itemsPage.costCenterTextBox.sendKeys(jsonCommon.textInput.leadingTrailingSpace, protractor.Key.TAB);
    await browser.sleep(4000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterContainer(jsonCommon.expectedText.leadingTrailingSpace)).toBe(true);
  });

  it("Test02 - Cost center name field should accept alphanumeric characters ", async () => {
    await itemsPage.clickAddCostCenterButton();
    await itemsPage.costCenterTextBox.sendKeys(alphanumericCCInput, protractor.Key.TAB);
    await browser.sleep(3000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterContainer(alphanumericCCInput)).toBe(true);
  });

  it("Test03 - cost center name field should accept all the special characters ", async () => {
    await itemsPage.clickAddCostCenterButton();
    await itemsPage.costCenterTextBox.sendKeys(jsonCommon.textInput.specialCharacters, protractor.Key.TAB)
    await browser.sleep(5000);
    expect(await itemsPage.isNewlyAddedCCChipPopulatedInTheCostCenterContainer(jsonCommon.textInput.specialCharacters)).toBe(true);
  });
});