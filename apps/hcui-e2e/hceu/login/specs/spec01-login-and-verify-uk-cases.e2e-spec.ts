import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate, deleteEstimate,clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { CreateEstimatePopUpPage, EstimateMeasurementUnits, EstimateLaborUnits } from "../../../src/libs/estimates/pages/create-estimate-pop-up.page";
import { DuplicateEstimatePopUpPage } from '../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { GroupingDropDownList } from "../../../src/libs/summary/pricedItems/pages/grouping-drop-down-list.page";

describe('Verify UK Login in Create Estimate, Systems, Search, Summary', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK login e2e');
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const duplicateEstimatePopUpPage = new DuplicateEstimatePopUpPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const groupingDropDownList = new GroupingDropDownList();
  
  beforeAll(async (done) => {
    await login();
    done();
  });

  it('Test001 Ensure labour units drop down and measurement units radio buttons are not displayed in create estimate screen', async () => {
    await estimatesPage.navigate();
    await clickCreateEstimateOrCreateFirstEstimateButton();
    expect(await estimatesPage.isLabourUnitsDisplayed()).toBe(false);
    expect(await estimatesPage.isMeasurementUnitsDisplayed()).toBe(false);
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test002 Ensure only specific Groupings are displayed for UK user in Summary screen', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickSummaryLink();
    await groupingDropDownList.clickGroupSelectBox(0);
    expect(await groupingDropDownList.getAllGroupByColumnElementsInDropDownList(0).count()).toEqual(5);
    expect(await groupingDropDownList.getAllGroupByColumnNamesDisplayedInDropDownList(0)).toEqual(['Drawing', 'Item Type', 'Manufacturer', 'Supplier','Quote']);
  }); 

  it('Test 003 Ensure Schedule Items, Systems, Labor Units are not displayed and Closeout / Tender Information is displayed for UK user in Duplicate Estimate UI', async () => {
    await secondaryNavigationPage.clickEstimateLink(estimateName);
    await estimatesPage.openDuplicateEstimatePopUp(estimateName);
    expect(await duplicateEstimatePopUpPage.isSystemsBoxDisplayed()).toBe(false);
    expect(await duplicateEstimatePopUpPage.isCloseoutBoxDisplayed()).toBe(true);
    expect(await duplicateEstimatePopUpPage.isLaborUnitsBoxDisplayed()).toBe(false);
    await createEstimatePopUpPage.cancelDuplicateEstimate();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  }); 

}); 
