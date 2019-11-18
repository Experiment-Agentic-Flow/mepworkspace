import { loginIfUserIsNotAlreadyLoggedIn } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { DrawingsPage } from "../../pages/drawings.page";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addPhysicalDrawings } from "../../utils/physical-drawing-helper.util"
import { addChilledWaterSupplySystem } from "../../../systems/utils/add-system-helper.util";

describe('Redirect to ticksheet page from drawing page test', () => {
  const estimateName = generateUniqueName('RedirectToTicksheetTest');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName);
    done();
  });

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  });

  it('Test01 - ensure that user is redirected to ticksheet page from drawing page', async () => {
    await drawingsPage.clickContinueWithoutDrawingLink();
    await addChilledWaterSupplySystem();
    await systemsPage.clickBeginTakeoffButton();
    await addPhysicalDrawings('TestDrawing1');
    await browser.get(browser.baseUrl + '/drawings');
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/ticksheet');
  })
})



