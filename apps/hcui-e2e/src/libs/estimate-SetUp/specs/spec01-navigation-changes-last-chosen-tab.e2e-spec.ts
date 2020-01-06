import { browser } from "protractor";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { EstimateSetUp } from "../Pages/estimate-setup.page";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";

describe('Spec01 - Navigation changes - Hightlight the last chosen tab', () => {
  const estimateName = generateUniqueName('Test for last chosen link');
  const estimateSetUp = new EstimateSetUp();
  const secondaryNavigationPage = new SecondaryNavigationPage();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetUp.clickEstimateSetUpLink();
    done();

  })
  afterAll(async(done)=> {
    await deleteEstimate(estimateName);
    done(); 


  })
  it('Drawing Link is displayed and clicked as last tab', async () => {
    await secondaryNavigationPage.clickSummaryLink();
    await estimateSetUp.clickEstimateSetUpLink();
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/drawings');

  })

  it('Schedule Items is displayed and clicked as last tab', async () => {
    await estimateSetUp.clickScheduleItemsLink();
    await secondaryNavigationPage.clickSummaryLink();
    await estimateSetUp.clickEstimateSetUpLink();
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/scheduleitems');
  })

  it('Systems is displayed and clicked as last tab', async () => {
    await estimateSetUp.clickSystemsLink();
    await secondaryNavigationPage.clickSummaryLink();
    await estimateSetUp.clickEstimateSetUpLink();
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/estimate-setup/systems');

  })

})