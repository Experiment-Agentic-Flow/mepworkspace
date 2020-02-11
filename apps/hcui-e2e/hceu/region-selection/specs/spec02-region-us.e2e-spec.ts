import { browser } from 'protractor'
import { login, loginWithoutRegion, logout } from '../../../src/libs/authenticate/utils/login-helper.util';
import { RegionPage, Region } from "../pages/region.page";
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { getEstimateRegion } from '../../../src/libs/authenticate/utils/region-settings-helper.util';

describe('Verify Region Selection Screen US Functionalities', () => {
  const regionPage = new RegionPage();
  const estimateName = generateUniqueName('US Estimate Region');
  beforeAll(async (done) => {
    await loginWithoutRegion('Honeycomb Romania Team');
    done();
  });
  it('Test01 Ensure user without region gets landed to region selection screen', async () => {
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/region');
  });
  it('Test02 Ensure region options in region combo box', async () => {
    await regionPage.clickRegionComboBox();
    await expect(regionPage.getRegions()).toEqual(['United Kingdom', 'United States', 'Canada']);
  });
  it('Test03 Ensure ability to select region from combo box', async () => {
    await regionPage.clickRegionComboBox();
    await regionPage.selectRegion(Region.US);
    await regionPage.clickContinueButton();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
  it('Test04 Ensure region combo box disabled when accessing region page directly(Through URL)', async () => {
    await browser.get(browser.baseUrl + '/region');
    await expect(regionPage.getRegionPlaceHolderText()).toContain('Region already selected as United States');
  });
  it('Test05 Ensure user with region gets landed to estimate screen', async () => {
    await logout();
    await login();
    expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/estimates');
  });
  it('Test06 Ensure estimate created with the region specific to the user', async () => {
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    expect(await getEstimateRegion(estimateName)).toContain('US');
  });
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    await regionPage.clearAllStorageAndCookies();
    await logout();
    done();
  })
});
