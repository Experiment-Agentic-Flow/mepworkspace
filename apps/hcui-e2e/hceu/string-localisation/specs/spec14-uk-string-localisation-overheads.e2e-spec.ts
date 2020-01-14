import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate} from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { CloseoutPage } from "../../../src/libs/closeout/pages/closeout.page";
import { CloseoutGeneralExpensesPage } from "../../../src/libs/closeout/pages/closeout-general-expenses.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';
import { stringLocalisationData } from "../../../test-data/localisation/string-localisation-data";

describe('Verify UK string localisation in overheads screen', () => {
  const secondaryNavigationPage = new SecondaryNavigationPage();
  const closeoutPage = new CloseoutPage();
  const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
  const estimateName = generateUniqueName('UK string localisation overheads');

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    await closeoutPage.clickGeneralExpensesTab();
    done();
  });

  it('Test01 Ensure UK string in add overhead button', async () => {
    expect(await closeoutGeneralExpensesPage.getAddOverheadButtonText()).toContain(stringLocalisationData.generalExpenses.addGeneralExpenseButtonText);
  });

  it('Test02 Ensure UK string in new add overhead description', async () => {
    await closeoutGeneralExpensesPage.clickAddOverheadButton();
    expect(await closeoutGeneralExpensesPage.getNewAddOverheadDescription()).toContain(stringLocalisationData.generalExpenses.newGeneralExpenseDescription);
  });

  it('Test03 Ensure UK string in delete overhead description', async () => {
    expect(await closeoutGeneralExpensesPage.getDeleteOverheadDescription()).toContain(stringLocalisationData.generalExpenses.deleteGeneralExpenseText);
  });

  it('Test04 Ensure UK string in overheads initial cost footer title', async () => {
    expect(await closeoutGeneralExpensesPage.getOverheadsInitialCostFooterTitleText()).toContain(stringLocalisationData.generalExpenses.generalExpenseInitialCost);
  });

  it('Test05 Ensure UK string in total overheads cost footer title', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalOverheadsCostFooterTitleText()).toContain(stringLocalisationData.generalExpenses.totalGeneralExpenseCost);
  });

  it('Test06 Ensure UK string in total labour hours title', async () => {
    expect(await closeoutGeneralExpensesPage.getTotalLabourHoursTitleText()).toContain(stringLocalisationData.closeout.footer.totalLaborHours);
  });

  it('Test07 Ensure UK string as estimate total', async () => {
    expect(await closeoutGeneralExpensesPage.getEstimateTotalTitleText()).toContain(stringLocalisationData.closeout.footer.projectTotal);
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 
