import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { DeleteAllLibrariesUtil } from "../../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";
import { CreateNewWBSUtil } from "../../../wbsCreationWizard/utils/create-wbs-helper.util";
import { SystemLevelTablePage } from "../../../systemLevelTable/pages/system-level-table.page";
import { ItemsPageGlobals } from "../../../globals/items-page-global";
import { NavigateToSLTFromWBSUtil } from "../../../wbsTable/util/navigation-helper.util";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";

const deleteAllLibrariesUtil  = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createNewWBSUtil = new CreateNewWBSUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonItems = require('../../../itemsPage/testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');

describe("Add WBS text input validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(3);
    await systemLevelTablePage.getListOfOnlineWBSTables();
    await createNewLibraryUtil.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.clickAddWBSButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Appropriate WBS suggestions has to be displayed when the user enters the search term", async () => {
    await itemsPage.getAddWBSSuggestionsForGivenSearchTerm(jsonItems.inputText.wbsTextInputValidSearchTerm);
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.wbsTextInputValidSearchTerm);
    expect(await itemsPage.getAddWBSSuggestions()).toEqual(ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm);
  });

  it("Test02 - WBS suggestions has to be displayed even when the user enters single character search term", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT), protractor.Key.BACK_SPACE);
    await itemsPage.getAddWBSSuggestionsForGivenSearchTerm(jsonItems.inputText.wbsSingleCharSearchTerm);
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.wbsSingleCharSearchTerm);
    expect(await itemsPage.getAddWBSSuggestions()).toEqual(ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm);
  });

  it("Test03 - No matches found should be displayed when the user enters an invalid search term", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT), protractor.Key.BACK_SPACE, generateUniqueName(15, "alphanumericCharacters"));
    await itemsPage.getAddWBSSuggestions();
    const arrLen = ItemsPageGlobals.addWBSSuggestions.length; 
    expect(await ItemsPageGlobals.addWBSSuggestions[arrLen - 1]).toBe(jsonCommon.errorString.noMatchesFound.toLocaleUpperCase());
  });

});