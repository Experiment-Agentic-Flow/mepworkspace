import { loginIfUserIsNotAlreadyLoggedIn } from '../../../src/libs/authenticate/utils/login-helper.util';
import { createNewEstimate, deleteEstimate } from "../../../src/libs/estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../../src/libs/common/utils/name-helper.util";
import { LabourPage } from "../../../src/libs/closeout/pages/closeout-labour.page";
import { SecondaryNavigationPage } from "../../../src/libs/common/pages/secondary-navigation.page";
import { EstimateMeasurementUnits, EstimateLaborUnits } from '../../../src/libs/estimates/pages/create-estimate-pop-up.page';

describe('Verify UK currency in labour screen', () => {
  const estimateName = generateUniqueName('UK currency localisation labour');
  const labourPage = new LabourPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName,EstimateLaborUnits.NoLaborUnitRequired,EstimateMeasurementUnits.NoMeasurementUnitRequired);
    await secondaryNavigationPage.clickCloseoutLink();
    done();
  });

  it('Test 01 Ensure total labour cost value displayed in UK currency', async()=>{
    expect(await labourPage.getTotalLabourCost()).toContain('£0.00');
  });

  it('Test 02 Ensure estimate total value displayed in UK currency', async()=>{
    expect(await labourPage.getProjectTotal()).toContain('£0.00');
  });

  it('Test 03 Ensure direct labour total cost displayed in UK currency', async()=>{
    expect(await labourPage.getDirectLabourTotalCost()).toContain('£0.00');
  });

  it('Test 04 Ensure breakdown factoring total cost displayed in UK currency', async()=>{
    expect(await labourPage.getBreakdownFactoringTotalCost()).toContain('£0.00');
  });

  it('Test 05 Ensure indirect labour total cost displayed in UK currency', async()=>{
    expect(await labourPage.getIndirectLabourTotalCost()).toContain('£0.00');
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

}); 