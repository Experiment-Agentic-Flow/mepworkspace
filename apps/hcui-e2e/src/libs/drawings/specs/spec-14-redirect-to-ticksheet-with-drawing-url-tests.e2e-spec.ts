import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { browser } from "protractor";
import { ManageDrawingList } from "../../ticksheet/pages/manageDrawingList.page";
import { DrawingsPage } from "../pages/drawings.page";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";

describe('Redirect to ticksheet with drawing URL', () => {
  const estimateName = generateUniqueName('newestimate');
  const drawingsPage = new DrawingsPage();
  const takeOffPage = new TakeoffPage();
  const ticksheetPage = new TicksheetPage();
  const manageDrawingList = new ManageDrawingList();

  beforeAll(async (done) => {
    await browser.waitForAngularEnabled();
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName);
    done();
  });

  it('Test 1 - Redirect to ticksheet with drawing url', async () => {
    await drawingsPage.clickContinueWithoutDrawingLink();
    await takeOffPage.clickBeginTakeoffButton();
    await ticksheetPage.clickDrawingDropDown();
    await ticksheetPage.clickManageDrawingsListOption();
    await manageDrawingList.clickAddDrawing();
    await manageDrawingList.enterDrawingName('TestDrawingName');
    await manageDrawingList.clickSaveButton();
    await browser.get(browser.baseUrl + '/drawings');
    await expect(browser.getCurrentUrl()).toBe(browser.baseUrl + '/ticksheet');
  })
})



