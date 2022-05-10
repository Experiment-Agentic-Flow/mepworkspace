import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser, protractor } from 'protractor';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { CLCreationGlobals } from '../../../globals/cost-library-creation-global';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');

describe('Search text input miscellaneous', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await createNewWBSUtil.createNewWBSAndEnableTableSharing(1, 2, 1);
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(CLCreationGlobals.costCenterTextInputBar);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Leading and trailing spaces should be trimmed from the search field', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(jsonCommon.textInput.leadingTrailingSpace);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe(jsonCommon.expectedText.leadingTrailingSpace);
  });

  it('Test02 - If neither a heading nor an item was found for the entered search term then "No matches found" hint text has to be displayed', async () => {
    expect(await addEstimateItemDialogPage.isNoMatchesFoundDisplayed()).toBe(true);
  });

  it('Test03 - Selecting a different CL choice from CL drop down should bring the search component back to its default state', async () => {
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe('');
  });

  it('Test04 - The search text input field should allow all the characters', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(
      jsonCommon.textInput.inputAlphanumeric + jsonCommon.textInput.specialCharacters
    );
    expect(await addEstimateItemDialogPage.isSearchTextInputFieldBorderBottomBlue()).toBe(true);
  });

  it('Test05 - Upon reopening the Add Estimate Item Dialog, search component should return back to its default state', async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await estimateGridPage.clickAddItemsButton();
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe('');
  });

  it('Test06 - The heading that matches the entered search term should be listed under the headings section even if there are no items attributed to the listed heading', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.wbsMinorCodeToWhichNoItemsAttributed
    );
    await addEstimateItemDialogPage.clickSearchButton();
    const arr = await addEstimateItemDialogPage.getSearchResults();
    expect(arr[0]).toContain(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.wbsMinorCodeToWhichNoItemsAttributed
    );
  });

  it('Test07 - If there are no relevant items for the entered search term, then the items section should not be displayed', async () => {
    expect(await addEstimateItemDialogPage.getSectionHeadersSearchDropdownList()).toEqual([
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.searchResultsSectionHeaders[0]
    ]);
  });

  it('Test08 - If there are no relevant headings for the entered search term, then the headings section should not be displayed', async () => {
    await addEstimateItemDialogPage.editTheSearchTerm(jsonAddEstimateItemDialogData.searchTextInputAddDialog.itemCode);
    await addEstimateItemDialogPage.clickSearchButton();
    expect(await addEstimateItemDialogPage.getSectionHeadersSearchDropdownList()).toEqual([
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.searchResultsSectionHeaders[1]
    ]);
  });

  it('Test09 - Selecting a different choice from the browse dropdown should bring the search component back to its default state', async () => {
    await addEstimateItemDialogPage.selectAChoiceFromBrowseDropDownList(jsonAddEstimateItemDialogData.browseByOptions[1]);
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe('');
  });

  it('Test10 - Search button should not get enabled upon entering three blank spaces', async () => {
    await addEstimateItemDialogPage.editTheSearchTerm('   ');
    expect(await addEstimateItemDialogPage.isSearchButtonEnabled()).toBe(false);
  });
});
