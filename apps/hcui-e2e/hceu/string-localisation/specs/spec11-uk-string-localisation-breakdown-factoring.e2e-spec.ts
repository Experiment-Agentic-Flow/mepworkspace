import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate} from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutBreakdownFactoringPage } from "../../../src/libs/closeout/pages/closeout-breakdown-factoring.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in breakdown factoring screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const closeoutBreakdownFactoringPage = new CloseoutBreakdownFactoringPage();
  const estimateName = generateUniqueName('UK string localisation breakdown factoring');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickBreakdownFactoringStartButton();
    done();
  });

  it('Test01 Ensure UK string in add breakdown text', async () => {
    expect(await closeoutBreakdownFactoringPage.getAddBreakdownText()).toContain(stringLocalisationData.breakDownFactoring.addBreakdownDescription);
  });

  it('Test02 Ensure UK string in unfactored labour hours title', async () => {
    expect(await closeoutBreakdownFactoringPage.getUnfactoredLabourHoursFooterTitle()).toContain(stringLocalisationData.breakDownFactoring.unfactoredLaborHours);
  });

  it('Test03 Ensure UK string in total labour factor title', async () => {
    expect(await closeoutBreakdownFactoringPage.getTotalLabourFactorFooterTitle()).toContain(stringLocalisationData.breakDownFactoring.totalLaborFactor);
  });

  it('Test04 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutBreakdownFactoringPage.getTotalLabourHoursFooterTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test05 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutBreakdownFactoringPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test06 Ensure UK string as estimate total', async () => {
    expect(await closeoutBreakdownFactoringPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test07 Ensure UK string in labour button', async () => {
    expect(await closeoutBreakdownFactoringPage.getLabourButtonText()).toContain(stringLocalisationData.breakDownFactoring.laborButton);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 