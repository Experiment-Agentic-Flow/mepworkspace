import { EstimateLandingPage } from '../../estimateLandingPage/pages/estimate-landing-page.page';
import { EstimateCreationPage } from '../pages/estimate-creation.page';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { DeleteEstimatesUtil } from '../../estimateLandingPage/utils/delete-estimate-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../common/utils/login-helper.util';
import { UnitsTableGlobals } from '../../globals/units-table-globals';
import { browser, protractor } from 'protractor';
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';
import { UnitsTablePage } from '../../unitsTable/pages/units-table.page';
import { NavigateToAnyOfTheSLTUtil } from '../../systemLevelTable/utils/navigation-helper.util';

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const unitsTablePage = new UnitsTablePage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');

describe('Units dropdown validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.getUnitsList();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 -  Clicking into the text input area of units dropdown should drop the suggestion list down', async () => {
    await estimateCreationPage.clickUnitsCombobox();
    expect(await estimateCreationPage.isUnitsDropdownListDisplayed()).toBe(true);
  });

  it('Test02 - All the units listed in the units dropdown list should match the ones in the units table', async () => {
    expect(await estimateCreationPage.getUnitsDropdownListItems()).toEqual(UnitsTableGlobals.unitsList);
  });

  it('Test03 - The user should be able to change the unit', async () => {
    await estimateCreationPage.assignAnUnit('box');
    expect(EstimateCreationGlobals.unit).toBe('box');
  });

  it('Test04 - Make sure that the units list is filtered based on the input given by the user', async () => {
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

  it('Test05 - When the user enters invalid search term, No matches found error string should be displayed', async () => {
    await estimateCreationPage.clearTheUnitsField();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonEstimateCreationData.textInput.unitsInValidEntry);
    expect(await estimateCreationPage.getUnitsFieldErrorString()).toBe(
      jsonEstimateCreationData.errorString.unitsInvalidInput
    );
  });

  it('Test06 - Create button should be in the disabled state when there is an error in the units dropdown', async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it('Test07 - The user should be able to select a unit from the suggestion list when there is "No matches found" error', async () => {
    await estimateCreationPage.clickUnitsComboboxDropDownArrow();
    await estimateCreationPage.assignAnUnit('bag');
    expect(EstimateCreationGlobals.unit).toBe('bag');
  });

  it('Test08 - Create button should get enabled once the user rectifies the error in the units dropdown', async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });
});
