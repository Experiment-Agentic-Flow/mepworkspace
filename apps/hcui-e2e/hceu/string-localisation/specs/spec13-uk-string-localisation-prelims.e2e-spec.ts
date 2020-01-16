import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate} from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutRentalEquipmentPage } from "../../../src/libs/closeout/pages/closeout-rental-equipment.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in prelims screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
  const estimateName = generateUniqueName('UK string localisation prelims');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickRentalEquipmentTab();
    done();
  });

  it('Test01 Ensure UK string in add prelims button', async () => {
    expect(await closeoutRentalEquipmentPage.getAddPrelimsButtonText()).toContain(stringLocalisationData.rentalEquipments.addRentalEquipmentButtonText);
  });

  it('Test02 Ensure UK string in new add prelims description', async () => {
    await closeoutRentalEquipmentPage.clickAddPrelimsButton();
    expect(await closeoutRentalEquipmentPage.getNewAddPrelimsDescription()).toContain(stringLocalisationData.rentalEquipments.newRentalEquipmentDescription);
  });

  it('Test03 Ensure UK string in delete prelims description', async () => {
    expect(await closeoutRentalEquipmentPage.getDeletePrelimsDescription()).toContain(stringLocalisationData.rentalEquipments.deleteRentalEquipmentText);
  });

  it('Test04 Ensure UK string in prelims initial cost footer title', async () => {
    expect(await closeoutRentalEquipmentPage.getPrelimsInitialCostFooterTitleText()).toContain(stringLocalisationData.rentalEquipments.rentalEquipmentInitialCost);
  });

  it('Test05 Ensure UK string in total prelims cost footer title', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalPrelimsCostFooterTitleText()).toContain(stringLocalisationData.rentalEquipments.totalRentalEquipmentCost);
  });

  it('Test06 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutRentalEquipmentPage.getTotalLabourHoursTitleText()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test07 Ensure UK string as estimate total', async () => {
    expect(await closeoutRentalEquipmentPage.getEstimateTotalTitleText()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  it('Test08 Ensure UK string in overheads button', async () => {
    expect(await closeoutRentalEquipmentPage.getOverheadsButtonText()).toContain(stringLocalisationData.rentalEquipments.overheadButton);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
