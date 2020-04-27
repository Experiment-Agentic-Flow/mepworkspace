//Test cases to verify estimate status
import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate, openDuplicateEstimate, duplicateEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimatesPage } from "../../../src/libs/estimates/pages/estimates.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify Estimate Status for UK specific user', () => {
  const estimateName = generateUniqueName('UK Estimate Status');
  const duplicateestimateName = generateUniqueName('UK Estimate Status')+"_dup";
  const estimatesPage = new EstimatesPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
    done();
  });

  it('Test 001 Ensure Estimate Status is displayed for UK user & its default value is Draft', async () => {
    expect(await estimatesPage.isEstimateStatusDisplayed()).toBe(true);
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Draft");
  });

  it('Test 002 Ensure All Estimate Status options are displayed for UK user', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    expect(await estimatesPage.estimateStatusDraft.getText()).toContain("Draft");
    expect(await estimatesPage.estimateStatusPending.getText()).toContain("Submitted");
    expect(await estimatesPage.estimateStatusLost.getText()).toContain("Lost");
    expect(await estimatesPage.estimateStatusWon.getText()).toContain("Won");
  });

  it('Test 003 Ensure UK user is able to Edit Estimate Status from default (draft) to Submitted', async () => {
    await estimatesPage.setEstimateStatusOptions("Submitted");
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Submitted");
  });

  it('Test 004 Ensure UK user is able to Edit Estimate Status from Submitted  to Lost', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    await estimatesPage.setEstimateStatusOptions("Lost");
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Lost");
  });

  it('Test 005 Ensure UK user is able to Edit Estimate Status from Lost to Draft', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    await estimatesPage.setEstimateStatusOptions("Draft");
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Draft");
  });

  it('Test 006 Ensure UK user is able to Duplicate Estimate with Statuses as same (i.e) Draft to Draft', async () => {
    await openDuplicateEstimate(estimateName);
    await duplicateEstimate(duplicateestimateName);
    await secondaryNavigationPage.clickEstimateLink(duplicateestimateName);
    expect(await estimatesPage.getEstimateStatusValue(duplicateestimateName)).toContain("Draft");
    await deleteEstimate(duplicateestimateName);
  });

  it('Test 007 Ensure UK user is able to Duplicate Estimate with Statuses as different (i.e) Lost to Draft', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    await estimatesPage.setEstimateStatusOptions("Lost");
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Lost");
    await openDuplicateEstimate(estimateName);
    await duplicateEstimate(duplicateestimateName);
    await secondaryNavigationPage.clickEstimateLink(duplicateestimateName);
    expect(await estimatesPage.getEstimateStatusValue(duplicateestimateName)).toContain("Draft");
    await deleteEstimate(duplicateestimateName);
  });

  it('Test 008 Ensure UK user is able to Edit Estimate Status to Won shows transfer warning', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    await estimatesPage.setEstimateStatusOptions("Won");
    expect(await estimatesPage.isEstimateTransferPopUpDisplayed()).toBe(true);
  });

  it('Test 009 Ensure UK user clicking Dont Transfer does not transfer Estimate to Contract Management', async () => {
    await estimatesPage.clickEstimateDontTransferButton();
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Lost");
  });

  /* Temporarily commenting this case as we do not have a proper Contract Management environment to transfer
  it('Test 010 Ensure UK user clicking Transfer transfers Estimate to Contract Management', async () => {
    await estimatesPage.clickEstimateStatusOptions(estimateName);
    await estimatesPage.setEstimateStatusOptions("Won");
    await estimatesPage.clickEstimateTransferButton();
    expect(await estimatesPage.getEstimateStatusValue(estimateName)).toContain("Won");
  });*/

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 