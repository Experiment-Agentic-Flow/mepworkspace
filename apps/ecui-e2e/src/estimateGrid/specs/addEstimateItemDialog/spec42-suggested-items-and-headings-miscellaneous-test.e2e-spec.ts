import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser, protractor } from 'protractor';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');

describe('Make sure that the suggested headings and items belongs to the selected CL and WBS', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The results presented under the Headings section should be within the WBS by which the user has decided to browse the cost library by', async () => {
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(jsonAddEstimateItemDialogData.searchTextInputAddDialog.searchTerm1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await addEstimateItemDialogPage.getSuggestedHeadingCodesSearchDropdown();
    await addEstimateItemDialogPage.getSelectedWBSNameAddEstItemDialog();
    expect(
      await addEstimateItemDialogPage.isAllTheSuggestedHeadingsBelongsToTheSelectedWBS(
        AddEstimateItemDialogGlobals.selectedWBSDropdownValue,
        AddEstimateItemDialogGlobals.suggestedHeadingCodes
      )
    ).toBe(true);
  });

  it('Test02 - The results presented under the Items section should be within the selected CL and within the WBS by which the user has decided to browse the cost library by', async () => {
    await addEstimateItemDialogPage.getSuggestedItemCodesSearchDropdown();
    await addEstimateItemDialogPage.getSelectedCLNameAddEstItemDialog();
    expect(await addEstimateItemDialogPage.isAllTheSuggestedItemsBelongsToTheSelectedCLAndWBS(
      AddEstimateItemDialogGlobals.selectedCLDropdownValue,
      AddEstimateItemDialogGlobals.selectedWBSDropdownValue,
      AddEstimateItemDialogGlobals.suggestedItemCodesSearchDropdown
    )).toBe(true);
  });

  it('Test03 - The list of items that matches the entered search term should be organized under the "leaf node" it belongs to', async () => {
    await addEstimateItemDialogPage.editTheSearchTerm(jsonAddEstimateItemDialogData.searchTextInputAddDialog.searchTerm2);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await addEstimateItemDialogPage.getSuggestedItemCodesSearchDropdown();
    await addEstimateItemDialogPage.getWBSMinorCodesUnderWhichSuggestedItemsAreListed();
    await addEstimateItemDialogPage.isSuggestedItemsOrganizedUnderAppropriateWBSMinor(
      AddEstimateItemDialogGlobals.selectedCLDropdownValue,
      AddEstimateItemDialogGlobals.selectedWBSDropdownValue,
      AddEstimateItemDialogGlobals.wbsMinorCodesUnderWhichSuggestedItemsAreListed[0],
      AddEstimateItemDialogGlobals.suggestedItemCodesSearchDropdown
    );
  });
});
