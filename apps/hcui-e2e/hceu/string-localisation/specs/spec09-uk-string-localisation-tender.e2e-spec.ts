import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in tender screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const estimateName = generateUniqueName('UK string localisation tender');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    done();
  });

  it('Test01 Ensure string displayed as labour in tender tab', async () => {
    expect(await closeoutPage.returnLaborTabName()).toContain(stringLocalisationData.closeout.header.laborTab);
  });

  it('Test02 Ensure string displayed as prelims in tender tab', async () => {
    expect(await closeoutPage.returnRentalEquipmentTabName()).toContain(stringLocalisationData.closeout.header.rentalEquipment);
  });

  it('Test03 Ensure string displayed as overheads in tender tab', async () => {
    expect(await closeoutPage.returnGeneralExpensesTabName()).toContain(stringLocalisationData.closeout.header.generalExpenses);
  });

  it('Test04 Ensure UK string in direct labour title', async () => {
    expect(await closeoutPage.getDirectLabourTitle()).toContain(stringLocalisationData.closeout.laborTab.directLabor);
  });

  it('Test05 Ensure UK string in indirect labour title', async () => {
    expect(await closeoutPage.getIndirectLabourTitle()).toContain(stringLocalisationData.closeout.laborTab.indirectLabor);
  });

  it('Test06 Ensure UK string in total labour cost title', async () => {
    expect(await closeoutPage.getTotalLabourCostTitle()).toContain(stringLocalisationData.closeout.laborTab.totalLaborCost);
  });

  it('Test07 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutPage.getTotalLabourHoursTitle()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test08 Ensure UK string as estimate total', async () => {
    expect(await closeoutPage.getEstimateTotalTitle()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });


  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 