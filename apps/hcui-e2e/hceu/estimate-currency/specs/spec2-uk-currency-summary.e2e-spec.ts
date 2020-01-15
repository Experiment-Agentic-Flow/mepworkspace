import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../../src/libs/estimates/pages/estimates.page';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in summary screen', () => {
  const estimatesPage = new EstimatesPage();
  const estimateName = generateUniqueName('UK currency localisation summary');
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickSummaryLink();
    done();
  });

  it('Test 01 Ensure summary material value displayed in UK currency', async () => {
    expect(await summaryPage.getSummaryMaterial()).toContain('£0.00');
  });

  it('Test 02 Ensure price header displayed with UK currency symbol', async () => {
    expect(await summaryPage.getPriceHeader()).toContain('Price (£)');
  });

  it('Test 03 Ensure net price header displayed with UK currency symbol', async () => {
    expect(await summaryPage.getNetPriceHeader()).toContain('Net\nPrice (£)');
  });

  it('Test 04 Ensure total price header displayed with UK currency symbol', async () => {
    expect(await summaryPage.getTotalPriceHeader()).toContain('Total\nPrice (£)');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 