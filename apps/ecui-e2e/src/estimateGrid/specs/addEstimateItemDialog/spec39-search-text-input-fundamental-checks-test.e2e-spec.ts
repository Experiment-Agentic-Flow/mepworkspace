import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../../common/utils/name-helper.util';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');

let searchTerm: string;

describe('Search text input fundamental checks', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[1]);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user has to enter minimum 3 characters to initiate the search', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(generateUniqueName(2));
    expect(await addEstimateItemDialogPage.isSearchButtonEnabled()).toBe(false);
  });

  it('Test02 - Pressing the enter key when the search term is not over 2 characters long should not start the search', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.isSuggestedResultsDroppedDown()).toBe(false);
  });

  it('Test03 - Search button should get enabled only after entering a minimum of 3 characters', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(1));
    expect(await addEstimateItemDialogPage.isSearchButtonEnabled()).toBe(true);
  });

  it('Test04 - The user should be able to clear the search term by clicking clear search icon', async () => {
    await addEstimateItemDialogPage.clickClearSearchIcon();
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe('');
  });

  it('Test05 - Clicking away or tabbing out from the search text input field should not initiate the search', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.wbsCode
    );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await addEstimateItemDialogPage.isSuggestedResultsDroppedDown()).toBe(false);
  });

  it('Test06 - Clicking the search button after entering the search term should present a list of all possible matches', async () => {
    await addEstimateItemDialogPage.clickSearchButton();
    await addEstimateItemDialogPage.getExistingSearchTerm();
    expect(
      await addEstimateItemDialogPage.isRelevantSuggestionsDisplayedForTheEnteredSearchTermAddItemDialogSearch(
        AddEstimateItemDialogGlobals.searchTerm
      )
    ).toBe(true);
  });

  it('Test07 - Based on the entered search term, there can be upto two categories of search results', async () => {
    expect(await addEstimateItemDialogPage.getSectionHeadersSearchDropdownList()).toEqual(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.searchResultsSectionHeaders
    );
  });

  it('Test08 - Clicking the search button after entering the search term should bring the cursor focus back to the search text input', async () => {
    await expect(await addEstimateItemDialogPage.isSearchTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test09 - Search results has to disappear when the user clears the search term', async () => {
    await addEstimateItemDialogPage.clearSearchTextInputField();
    expect(await addEstimateItemDialogPage.isSuggestedResultsDroppedDown()).toBe(false);
  });

  it('Test10 - Pressing the enter key after entering the search term should present a list of all possible matches', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.wbsDescription
    );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    searchTerm = await addEstimateItemDialogPage.getExistingSearchTerm();
    expect(
      await addEstimateItemDialogPage.isRelevantSuggestionsDisplayedForTheEnteredSearchTermAddItemDialogSearch(
        AddEstimateItemDialogGlobals.searchTerm
      )
    ).toBe(true);
  });

  it('Test11 - Pressing the tab key or clicking away from the search results should get rid of the search results', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    expect(await addEstimateItemDialogPage.isSuggestedResultsDroppedDown()).toBe(false);
  });

  it('Test12 - Pressing the tab key or clicking away from the search results should retain the search term', async () => {
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe(searchTerm);
  });

  it('Test13 - Selecting a different WBS choice from WBS drop down should bring the search component back to its default state', async () => {
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe('');
  });
});
