import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { async } from "@angular/core/testing";
import { browser } from "protractor";
import { createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { SystemsPage } from "../pages/systems.page";
import { EstimateSetUp } from "../../estimate-SetUp/Pages/estimate-setup.page";

describe('Add new system',()=>{
  const estimatesPage = new EstimatesPage();
  const TestEstimate = generateUniqueName('RedirectToTakeoffPage-BasicTests');
  const systemsPage = new SystemsPage();
  const estimateSetUp = new EstimateSetUp();

  beforeAll(async(done)=>{
    await browser.waitForAngularEnabled(false);
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(TestEstimate);
    
    done();

  })

  it('add new pre-defined system from the list',async()=>{
    await estimateSetUp.clickSystemsLink();
    await systemsPage.clickAddSystemButton("Sanitary Vent");



  })
})