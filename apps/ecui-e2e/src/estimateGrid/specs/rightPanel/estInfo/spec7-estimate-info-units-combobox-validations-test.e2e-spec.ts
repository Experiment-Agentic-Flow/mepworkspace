import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateCreationGlobals } from '../../../../globals/estimate-creation-global';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { EstimateGridPage } from '../../../pages/estimate-grid.page';
import { NavigateToAnyOfTheSLTUtil } from '../../../../systemLevelTable/utils/navigation-helper.util';
import { UnitsTablePage } from '../../../../unitsTable/pages/units-table.page';
import { EstimateCreationPage } from '../../../../estimateCreationWizard/pages/estimate-creation.page';
import { browser } from 'protractor';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const estimateGridPage = new EstimateGridPage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();
const unitsTablePage = new UnitsTablePage();
const estimateCreationPage = new EstimateCreationPage();
const estimateInfoPage = new EstimateInfoPage();

import { UnitsTableGlobals } from '../../../../globals/units-table-globals';
import { protractor } from 'protractor/built/ptor';
import { EstimateInfoPage } from '../../../pages/estimate-info.page';

const jsonEstimateCreationData = require('../../../../estimateCreationWizard/testData/data.json');

describe('Estimate info - Units dropdown validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.getUnitsList();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 -  Clicking into the text input area of units dropdown should drop the suggestion list down', async () => {
    await browser.sleep(2000);
    await estimateCreationPage.clickUnitsCombobox();
    expect(await estimateCreationPage.isUnitsDropdownListDisplayed()).toBe(true);
  });

  it('Test02 - All the units listed in the units dropdown list should match the ones in the units table', async () => {
    expect(await estimateCreationPage.getUnitsDropdownListItems()).toEqual(UnitsTableGlobals.unitsList);
  });

  it('Test03 - The user should be able to change the unit', async () => {
    await estimateCreationPage.assignAnUnit('sqft');
    expect(await EstimateCreationGlobals.unit).toBe('sqft');
  });

  it('Test04 - The estimate info panel should not be closed when the user selects an unit from the suggestion list', async () => {
    expect(await estimateRightPanelPage.isEstimateRightPanelDisplayed()).toBe(true);
  });

  it('Test05 - The unit displayed in the totals bar should listen to the changes made to the unit dropdown in the estimate info panel', async () => {
    expect(await estimateGridPage.getEstimateUnitFromTotalsBar()).toBe('sqft');
  });

  it('Test06 - Make sure that the units list is filtered based on the input given by the user', async () => {
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
    await browser.sleep(2000);
    await estimateCreationPage.clearTheUnitsField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonEstimateCreationData.textInput.unitsValidEntry);
    expect(
      await estimateCreationPage.isRelevantSuggestionsDisplayedForTheEnteredSearchTerm(
        jsonEstimateCreationData.textInput.unitsValidEntry
      )
    ).toBe(true);
  });

  it('Test07 - No matches found error string has to be displayed when the user enters invalid data', async () => {
    await estimateCreationPage.clearTheUnitsField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonEstimateCreationData.textInput.unitsInValidEntry);
    expect(await estimateCreationPage.getUnitsFieldErrorString()).toBe(
      jsonEstimateCreationData.errorString.unitsInvalidInput
    );
  });

  it('Test08 - The user should be able to select a unit from the suggestion list when there is "No matches found" error', async () => {
    await estimateCreationPage.clickUnitsCombobox();
    await estimateCreationPage.assignAnUnit('kg');
    expect(await EstimateCreationGlobals.unit).toBe('kg');
  });

  it('Test09 - Cicking away from the estimate info panel when there is an error in the units dropdown should retain the previous valid entry', async () => {
    await estimateCreationPage.clearTheUnitsField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonEstimateCreationData.textInput.unitsInValidEntry, protractor.Key.TAB);
    await estimateRightPanelPage.clickEstimateInfoIconFromRightPanel();
    await browser.sleep(2000);
    await estimateInfoPage.getUnitsDropdownValue();
    expect(await EstimateCreationGlobals.unit).toBe('kg');
  });
});
