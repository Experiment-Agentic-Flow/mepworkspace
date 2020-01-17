import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate} from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutIndirectLaborPage } from "../../../src/libs/closeout/pages/closeout-indirect-labor.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in indirect labour screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
  const estimateName = generateUniqueName('UK string localisation indirect labour');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickIndirectLaborStartButton();
    done();
  });

  it('Test01 Ensure UK string in add indirect labour button text', async () => {
    expect(await closeoutIndirectLaborPage.getAddIndirectLabourButtonText()).toContain(stringLocalisationData.inDirectLabor.addIndirectLaborButtonText);
  });

  it('Test02 Ensure UK string in add indirect labour textbox text', async () => {
    await closeoutIndirectLaborPage.clickAddIndirectLaborButton(); 
    expect(await closeoutIndirectLaborPage.getNewAddIndirectLabourDescription()).toContain(stringLocalisationData.inDirectLabor.newIndirectLaborDescription);
  });

  it('Test03 Ensure UK string in total indirect labour hours footer title', async () => {
    expect(await closeoutIndirectLaborPage.getTotalIndirectLabourHoursFooterTitle()).toContain(stringLocalisationData.inDirectLabor.totalIndirectLaborHours);
  });

  it('Test04 Ensure UK string in total indirect labour cost footer title', async () => {
    expect(await closeoutIndirectLaborPage.getTotalIndirectLabourCostFooterTitle()).toContain(stringLocalisationData.inDirectLabor.totalIndirectLaborCost);
  });

  it('Test05 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutIndirectLaborPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test06 Ensure UK string as estimate total', async () => {
    expect(await closeoutIndirectLaborPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test07 Ensure UK string in labour button', async () => {
    expect(await closeoutIndirectLaborPage.getLabourButtonText()).toContain(stringLocalisationData.inDirectLabor.laborButton);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
