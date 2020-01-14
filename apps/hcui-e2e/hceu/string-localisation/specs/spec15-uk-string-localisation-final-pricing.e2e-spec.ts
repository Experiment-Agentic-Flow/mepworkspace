import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate} from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutFinalPricingPage } from "../../../src/libs/closeout/pages/closeout-final-pricing.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in final pricing screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
  const estimateName = generateUniqueName('UK string localisation final pricing');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickFinalPricingTab();
    done();
  });

  it('Test01 Ensure UK string in labour title', async () => {
    expect(await closeoutFinalPricingPage.getLaborTitleText()).toContain(stringLocalisationData.finalPricing.laborText);
  });

  it('Test02 Ensure UK string in direct labour title', async () => {
    expect(await closeoutFinalPricingPage.getDirectLaborTitleText()).toContain(stringLocalisationData.finalPricing.directLaborText);
  });

  it('Test03 Ensure UK string in indirect labour title', async () => {
    expect(await closeoutFinalPricingPage.getIndirectLaborTitleText()).toContain(stringLocalisationData.finalPricing.indirectLaborText);
  });

  it('Test04 Ensure UK string in prelims title', async () => {
    expect(await closeoutFinalPricingPage.getPrelimsTitleText()).toContain(stringLocalisationData.finalPricing.rentalEquipmentText);
  });

  it('Test05 Ensure UK string in overheads title', async () => {
    expect(await closeoutFinalPricingPage.getOverheadsTitleText()).toContain(stringLocalisationData.finalPricing.generalExpensesText);
  });

  it('Test06 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutFinalPricingPage.getTotalLaborHoursTitleText()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test07 Ensure UK string as estimate total', async () => {
    expect(await closeoutFinalPricingPage.getEstimateTotalTitleText()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
