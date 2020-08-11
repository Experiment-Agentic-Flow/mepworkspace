import { browser } from 'protractor'
import { login, loginWithoutRegion, logout } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../pages/region.page";
import { createNewEstimate, editEstimate, deleteEstimate, duplicateEstimate, saveEditedEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { getEstimateRegion, getEstimateCurrency, getEstimateMesaurementUnit, getEstimateLaborUnit, getEstimateStatus, getContractManagementEnabledFlag } from '../../../src/libs/authenticate/utils/region-settings-helper.util';
import { DrawingsPage } from '../../../src/libs/drawings/pages/drawings.page';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { DeselectOptions } from '../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';

describe('Verify Region Selection Screen Functionalities', () => {
  const regionPage = new RegionPage();
  const drawingsPage = new DrawingsPage();
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK Estimate Region');
  const estimateName_Edit = generateUniqueName('UK Estimate Region Edit');
  const estimateName_Duplicate = generateUniqueName('UK Estimate Region Duplicate');
  beforeAll(async (done) => {
    await loginWithoutRegion(browser.params.login.customerName);
    done();
  });
  it('Test01 Ensure user without region gets landed to region selection screen', async () => {
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/region');
  });
  it('Test02 Ensure region options in region combo box', async () => {
    await regionPage.clickRegionComboBox();
    await expect(regionPage.getRegions()).toEqual(['United Kingdom', 'United States', 'Canada', 'Switzerland']);
    await browser.get(browser.baseUrl + '/region');
  });
  it('Test03 Ensure ability to select region from combo box', async () => {
    await browser.manage().timeouts().setScriptTimeout(150000);
    await regionPage.selectRegion(Region.UK);
    await regionPage.clickContinueButton();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
  it('Test04 Ensure region combo box disabled when accessing region page directly(Through URL)', async () => {
    await browser.get(browser.baseUrl + '/region');
    await expect(regionPage.getRegionPlaceHolderText()).toContain('Region already selected as United Kingdom');
  });
  it('Test05 Ensure user with region gets landed to estimate screen', async () => {
    await logout();
    await login();
    await browser.manage().timeouts().setScriptTimeout(150000);
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
  it('Test06 Ensure estimate created with the region specific to the user', async () => {
    await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
    expect(await getEstimateRegion(estimateName)).toContain('UK');
    expect(await getEstimateCurrency(estimateName)).toContain('GBP');
    expect(await getEstimateMesaurementUnit(estimateName)).toContain('Metric (centimeters, meters)');
    expect(await getEstimateLaborUnit(estimateName)).toContain('UK Labour');
    expect(await getEstimateStatus(estimateName)).toContain('Draft');
    await drawingsPage.clickBackToEstimatesLink(estimateName);
  });
  it('Test07 Ensure estimate edited with the region specific to the user', async () => {
    await editEstimate(estimateName);
    await saveEditedEstimate(estimateName_Edit);
    expect(await getEstimateRegion(estimateName_Edit)).toContain('UK');
    expect(await getEstimateCurrency(estimateName_Edit)).toContain('GBP');
    expect(await getEstimateMesaurementUnit(estimateName_Edit)).toContain('Metric (centimeters, meters)');
    expect(await getEstimateLaborUnit(estimateName_Edit)).toContain('UK Labour');
    expect(await getEstimateStatus(estimateName_Edit)).toContain('Draft');

  });
  it('Test08 Ensure estimate duplicated with the region specific to the user', async () => {
    await duplicateEstimate(estimateName, estimateName_Duplicate, [DeselectOptions.All]);
    expect(await getEstimateRegion(estimateName_Duplicate)).toContain('UK');
    expect(await getEstimateCurrency(estimateName_Duplicate)).toContain('GBP');
    expect(await getEstimateMesaurementUnit(estimateName_Duplicate)).toContain('Metric (centimeters, meters)');
    expect(await getEstimateLaborUnit(estimateName_Duplicate)).toContain('UK Labour');
    expect(await getEstimateStatus(estimateName_Duplicate)).toContain('Draft');

  });
  it('Test09 Ensure ContractMangementFlag for UK region', async () => {
    await estimatesPage.navigate();
    expect(await getContractManagementEnabledFlag()).toBe(true);
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName_Edit);
    await deleteEstimate(estimateName_Duplicate);
    done();
  })
});
