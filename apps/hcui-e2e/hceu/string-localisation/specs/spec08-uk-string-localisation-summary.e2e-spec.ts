import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SummaryPage } from "../../../src/libs/summary/pages/summary.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in summary screen', () => {
  const summaryPage = new SummaryPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const estimateName = generateUniqueName('UK string localisation summary');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickSummaryLink();
    done();
  });

  it('Test01 Ensure UK string in labour header', async () => {
    expect(await summaryPage.getLabourHeader()).toContain(stringLocalisationData.summary.grid.labour);
  });

  it('Test02 Ensure UK string in total labour header', async () => {
    expect(await summaryPage.getTotalLabourHeader()).toContain(stringLocalisationData.summary.grid.totalLabor);
  });

  it('Test03 Ensure UK string in summary labour', async () => {
    expect(await summaryPage.getSummaryLabour()).toContain(stringLocalisationData.summary.footer.summaryLabor);
  });

  it('Test04 Ensure UK string next closeout button', async () => {
    expect(await summaryPage.getNextCloseOutButtonText()).toContain(stringLocalisationData.summary.footer.nextCloseoutButton);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 