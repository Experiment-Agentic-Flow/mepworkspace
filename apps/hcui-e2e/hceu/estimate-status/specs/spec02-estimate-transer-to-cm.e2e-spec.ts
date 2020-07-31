import { browser } from 'protractor';
import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate, openDuplicateEstimate, duplicateEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimatesPage } from "../../../src/libs/estimates/pages/estimates.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { TicksheetPage } from "../../../src/libs/ticksheet/pages/ticksheet.page";
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { addSystemAndNavigateToTakeOff, addItemsToPicklist, addLuckinsItemToTakeoff } from "../../../src/libs/search/utils/search-helper.util";
import { commonTakeoffTestData } from "../../../test-data/luckins-item-data/common-takeoff-test-data";

describe('Verify Estimate Status for UK specific user', () => {
  const estimateName = generateUniqueName('UK Estimate Status');
  const estimateNameWithFinalPricing = generateUniqueName('UK Estimate Final Price');
  const estimatesPage = new EstimatesPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const tickSheetPage = new TicksheetPage();
  const drawingsPage = new DrawingsPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
    await createNewEstimate(estimateNameWithFinalPricing, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await drawingsPage.clickSelectSystemButton();
    await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
    await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
    await tickSheetPage.clickBackToEstimateButton(estimateName);
    done();
  });

  it('Test 01 Ensure UK user is able to Edit Estimate Status to Won shows transfer warning text(Estimate without final pricing)', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    await estimatesPage.setEstimateStatusOptions("Won");
    expect(await estimatesPage.isEstimateTransferPopUpDisplayed()).toBe(true);
    expect(await estimatesPage.getEstimateTransferPopupText()).toContain("Because you've set the status to 'Won', you can now transfer the estimate to Contract Management");
    expect(await estimatesPage.getFinalPricingNotificationText()).toContain("But first, please complete the Final Pricing section.");
  });

  it('Test 02 Ensure clicking on final pricing link redirects to closeout screen', async () => {
    await estimatesPage.clickFinalPricingLink();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/closeout');
    await estimatesPage.navigate();
  });

  it('Test 03 Ensure UK user is able to Edit Estimate Status to Won shows transfer warning(Estimate with final pricing)', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateNameWithFinalPricing);
    await estimatesPage.setEstimateStatusOptions("Won");
    expect(await estimatesPage.isEstimateTransferPopUpDisplayed()).toBe(true);
    expect(await estimatesPage.getEstimateTransferPopupText()).toContain("Because you've set the status to 'Won', you can now transfer the estimate to Contract Management");
  });

  it('Test 04 Ensure UK user clicking Dont Transfer does not transfer Estimate to Contract Management', async () => {
    await estimatesPage.clickEstimateDontTransferButton();
    expect(await estimatesPage.getEstimateStatusValue(estimateNameWithFinalPricing)).toContain("Draft");
  });

  /* Temporarily commenting this case as we do not have a proper Contract Management environment (against develop) to transfer
  it('Test 05 Ensure UK user clicking Transfer transfers Estimate to Contract Management', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateNameWithFinalPricing);
    await estimatesPage.setEstimateStatusOptions("Won");
    await estimatesPage.clickEstimateTransferButton();
    expect(await estimatesPage.getEstimateStatusValueTransferred(estimateNameWithFinalPricing)).toContain("Won (transferred)");
  });*/

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    await deleteEstimate(estimateNameWithFinalPricing);
    done();
  });

}); 