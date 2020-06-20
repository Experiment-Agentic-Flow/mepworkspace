import { login } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, editEstimate, deleteEstimate, openDuplicateEstimate, clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CreateEstimatePopUpPage, EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { DuplicateEstimatePopUpPage } from '../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';
import { stringLocalisationData } from '../../../test-data/localisation/string-localisation-data';

describe('Verify Estimate ID & Duplicate Estimate options for UK specific user', () => {
  const estimateName = generateUniqueName('UK Estimate ID & Duplicate');
  const createEstimatePopUpPage = new CreateEstimatePopUpPage();
  const duplicateEstimatePopUpPage = new DuplicateEstimatePopUpPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickEstimateLink(estimateName);
    await clickCreateEstimateOrCreateFirstEstimateButton();   
    done();
  });

  it('Test 001 Ensure Estimate Name, Estimate ID, Estimator Name are mandatory fields for UK user in Create Estimate UI', async () => {
    expect(await createEstimatePopUpPage.isEstimateNameMandatoryDisplayed()).toBe(true);
    expect(await createEstimatePopUpPage.isEstimateIDMandatoryDisplayed()).toBe(true);
  });

  it('Test 002 Ensure Estimate Name and Estimate ID validation messages are shown properly for UK user in Create Estimate UI', async () => {
    await createEstimatePopUpPage.saveCreateEstimateWithoutData();
    expect(await createEstimatePopUpPage.estimateNameValidationMessage.getText()).toContain(stringLocalisationData.en_GB.estimateValidationMessages.estimateName);
    expect(await createEstimatePopUpPage.estimateIDValidationMessage.getText()).toContain(stringLocalisationData.en_GB.estimateValidationMessages.estimateID);
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test 003 Ensure Estimate Name, Estimate ID, Estimator Name are mandatory fields for UK user in Edit Estimate UI', async () => {
    await editEstimate(estimateName);
    expect(await createEstimatePopUpPage.isEstimateNameMandatoryDisplayed()).toBe(true);
    expect(await createEstimatePopUpPage.isEstimateIDMandatoryDisplayed()).toBe(true);
  });

  it('Test 004 Ensure Estimate Name and Estimate ID validation messages are shown properly for UK user in Edit Estimate UI', async () => {
    await createEstimatePopUpPage.saveEditEstimateWithoutData();
    expect(await createEstimatePopUpPage.estimateNameValidationMessage.getText()).toContain(stringLocalisationData.en_GB.estimateValidationMessages.estimateName);
    expect(await createEstimatePopUpPage.estimateIDValidationMessage.getText()).toContain(stringLocalisationData.en_GB.estimateValidationMessages.estimateID);
    await createEstimatePopUpPage.cancelEstimate();
  });

  it('Test 005 Ensure Estimate Name, Estimate ID, Estimator Name are mandatory fields for UK user in Duplicate Estimate UI', async () => {
    await openDuplicateEstimate(estimateName);
    expect(await createEstimatePopUpPage.isEstimateNameMandatoryDisplayed()).toBe(true);
    expect(await createEstimatePopUpPage.isEstimateIDMandatoryDisplayed()).toBe(true);
  });

  it('Test 006 Ensure Schedule Items, Labor Units are not displayed and Systems, Closeout / Tender Information are displayed for UK user in Duplicate Estimate UI', async () => {
    expect(await duplicateEstimatePopUpPage.isScheduleItemsBoxDisplayed()).toBe(true);
    expect(await duplicateEstimatePopUpPage.isSystemsBoxDisplayed()).toBe(true);
    expect(await duplicateEstimatePopUpPage.isCloseoutBoxDisplayed()).toBe(true);
    expect(await duplicateEstimatePopUpPage.isLaborUnitsBoxDisplayed()).toBe(false);
  });

  it('Test 007 Ensure Estimate Name and Estimate ID validation messages are shown properly for UK user in Duplicate Estimate UI', async () => {
    await createEstimatePopUpPage.saveDuplicateEstimateWithoutData();
    expect(await createEstimatePopUpPage.estimateNameValidationMessage.getText()).toContain(stringLocalisationData.en_GB.estimateValidationMessages.jobName);
    expect(await createEstimatePopUpPage.estimateIDValidationMessage.getText()).toContain(stringLocalisationData.en_GB.estimateValidationMessages.estimateID);
    await createEstimatePopUpPage.cancelDuplicateEstimate();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 