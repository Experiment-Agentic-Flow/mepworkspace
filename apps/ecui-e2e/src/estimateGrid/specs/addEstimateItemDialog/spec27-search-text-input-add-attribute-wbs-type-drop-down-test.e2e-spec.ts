import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { generateUniqueName } from '../../../common/utils/name-helper.util';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');
const jsonCommon = require('../../../common/testData/data.json');

let arr = [];

describe('Search Text Input Validation', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(jsonCommon.sampleCLAndWBSes.wbses[1]);
    await addEstimateItemDialogPage.clickWBSTypeDropDownFilterTextInput(AddEstimateItemDialogGlobals.selectedAttribute);
    arr = await addEstimateItemDialogPage.getWBSTypeDropDownListItems(jsonCommon.sampleCLAndWBSes.wbses[1]);
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - The user should be allowed to click in the WBS type dropdown and enter the search term', async () => {
    await addEstimateItemDialogPage.clickWBSTypeDropDownFilterTextInput(jsonCommon.sampleCLAndWBSes.wbses[1]);
    await addEstimateItemDialogPage.enterSearchTermIntoWBSTypeDropdownTextInput(
      jsonCommon.sampleCLAndWBSes.wbses[1],
      jsonAddEstimateItemDialogData.addAttributeSearchTextInput.validSearchTermDes
    );
    expect(
      await addEstimateItemDialogPage.getWBSTypeDropdownFilterTextInput(jsonCommon.sampleCLAndWBSes.wbses[1])
    ).toEqual(jsonAddEstimateItemDialogData.addAttributeSearchTextInput.validSearchTermDes);
  });

  it('Test02 - The user should be allowed to search the work breakdown by its description and work breakdown suggestions should be filtered based on the entered search term', async () => {
    expect(
      await addEstimateItemDialogPage.isRelevantSuggestionsDisplayedForTheEnteredSearchTerm(
        jsonCommon.sampleCLAndWBSes.wbses[1],
        jsonAddEstimateItemDialogData.addAttributeSearchTextInput.validSearchTermDes
      )
    ).toBe(true);
  });

  it('Test03 - The user should be allowed to search the work breakdown by its code and work breakdown suggestions should be filtered based on the entered search term', async () => {
    await addEstimateItemDialogPage.editWBSTypeDropDownFilterTextInput(
      jsonCommon.sampleCLAndWBSes.wbses[1],
      jsonAddEstimateItemDialogData.addAttributeSearchTextInput.validSearchTermCode
    );
    expect(
      await addEstimateItemDialogPage.isRelevantSuggestionsDisplayedForTheEnteredSearchTerm(
        jsonCommon.sampleCLAndWBSes.wbses[1],
        jsonAddEstimateItemDialogData.addAttributeSearchTextInput.validSearchTermCode
      )
    ).toBe(true);
  });

  it('Test04 - Appropriate suggestions has to be displayed even when the user enters the single character search term', async () => {
    await addEstimateItemDialogPage.editWBSTypeDropDownFilterTextInput(
      jsonCommon.sampleCLAndWBSes.wbses[1],
      jsonAddEstimateItemDialogData.addAttributeSearchTextInput.singleCharSearchTerm
    );
    expect(
      await addEstimateItemDialogPage.isRelevantSuggestionsDisplayedForTheEnteredSearchTerm(
        jsonCommon.sampleCLAndWBSes.wbses[1],
        jsonAddEstimateItemDialogData.addAttributeSearchTextInput.singleCharSearchTerm
      )
    ).toBe(true);
  });

  it('Test05 - If there are no matches found for the entered search term, then the "unassigned" should be the only available option', async () => {
    await addEstimateItemDialogPage.editWBSTypeDropDownFilterTextInput(
      jsonCommon.sampleCLAndWBSes.wbses[1],
      generateUniqueName(15, 'alphanumericCharacters')
    );
    expect(await addEstimateItemDialogPage.getWBSTypeDropDownListItems(jsonCommon.sampleCLAndWBSes.wbses[1])).toEqual([
      jsonCommon.wbsTypeDropDown.unassignedText
    ]);
  });
});
