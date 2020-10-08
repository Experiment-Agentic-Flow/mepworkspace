import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { DrawingsPage } from "../../pages/drawings.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addPhysicalDrawings } from "../../utils/physical-drawing-helper.util"
import { addSystems } from "../../../systems/utils/add-system-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { EstimateSetupPage } from "../../../estimate-setup/pages/estimate-setup.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Sepc04 - Redirect to ticksheet page from drawing page test', () => {
  const estimateName = generateUniqueName('RedirectToTicksheetTest');
  const systemsPage = new SystemsPage();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    done();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

  it('Test01 ensure that user is redirected to ticksheet page from drawing page', async () => {
    await secondaryNavigationPage.clickSystemsLink();
    await addSystems(['Chilled Water (Supply)']);
    await systemsPage.clickBeginTakeoffButton();
    await addPhysicalDrawings('TestDrawing1');
    await browser.get(browser.baseUrl + '/estimate-setup/drawings');
    expect(await browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');
  })
})



