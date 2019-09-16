import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { uploadSingleFile } from "common_e2e_files/utils/upload-helper.util";
import { ManageDrawingList } from "../../ticksheet/pages/manageDrawingList.page";
import { async } from "q";
import { DrawingsPage } from "../pages/drawings.page";
import { browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";
import { Takeoff } from "common_e2e_files/utils/seed-data.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { take } from "rxjs/operators";
import { generateUniqueName } from "../../common/utils/name-helper.util";


describe('Redirect to ticksheet with drawing URL', () => {
  const estimateName = generateUniqueName('newestimate');
  const drawingsPage = new DrawingsPage();
  const takeOffPage = new TakeoffPage();
  const manageDrawingList = new ManageDrawingList();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName);
    done();




  });

  fit('Test 1 - Redirect to ticksheet with drawing url', async () => {
    await drawingsPage.continueWithoutDrawingsLink.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 120000);
    await takeOffPage.beginTakeoffButton.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 120000);
    await manageDrawingList.clickDrawingDropDown();
    await manageDrawingList.clickManageDrawingList();
    await manageDrawingList.clickAddDrawing();
    await manageDrawingList.enterDrawingName('TestDrawingName');
    await manageDrawingList.clickSaveButton();
    await browserWaitUntilUrlIs(browser.baseUrl + '/ticksheet', 1200000);
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/ticksheet');
    browser.sleep(5000);
    
  })


})



