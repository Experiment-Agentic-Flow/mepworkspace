import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate, clickCreateEstimateOrCreateFirstEstimateButton } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutDirectLaborPage } from "../../../src/libs/closeout/pages/closeout-direct-labor.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in direct labour screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const closeoutDirectLabourPage = new CloseoutDirectLaborPage();
  const estimateName = generateUniqueName('UK string localisation direct labour');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickDirectLaborStartButton();
    done();
  });

  it('Test01 Ensure UK string in direct labour title', async () => {
    expect(await closeoutDirectLabourPage.getDirectLabourTitle()).toContain(stringLocalisationData.directLabor.directLaborTitle);
  });

  it('Test02 Ensure UK string in direct labour text for average crew rate', async () => {
    expect(await closeoutDirectLabourPage.getDirectLabourText()).toContain(stringLocalisationData.directLabor.averageCrewRateText);
  });

  it('Test03 Ensure UK string in direct labour text for calculated crew rate', async () => {
    await closeoutDirectLabourPage.clickRateTableDropdown();
    await closeoutDirectLabourPage.clickCalculatedCrewRateDropdown();
    expect(await closeoutDirectLabourPage.getDirectLabourText()).toContain(stringLocalisationData.directLabor.calculatedCrewRateText);
  });

  it('Test04 Ensure UK string in total labour cost title', async () => {
    expect(await closeoutDirectLabourPage.getTotalLabourCostTitle()).toContain(stringLocalisationData.directLabor.totalLaborCost);
  });

  it('Test05 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutDirectLabourPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test06 Ensure UK string as estimate total', async () => {
    expect(await closeoutDirectLabourPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test07 Ensure UK string in labour button', async () => {
    expect(await closeoutDirectLabourPage.getLabourButtonText()).toContain(stringLocalisationData.directLabor.laborButton);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 