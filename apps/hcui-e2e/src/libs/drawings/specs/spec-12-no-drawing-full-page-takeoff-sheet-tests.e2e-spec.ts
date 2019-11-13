import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SystemsPage } from '../../systems/pages/systems.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { DrawingsPage } from '../pages/drawings.page';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';

describe('No Drawing uploaded - full page takeoff sheet tests', () => {
    const estimateName = generateUniqueName('NoDrawingsTakeoffSheetTests');
    const drawingName = 'E1.1 - Trimble WCO';
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const systemsPage = new SystemsPage();
    const takeoffPage = new TakeoffPage();
    const drawingsPage = new DrawingsPage();

    beforeAll(async () => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await browser.waitForAngularEnabled(true);
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff button on systems page', async () => {
        await secondaryNavigationPage.clickSystemsLink();
        await systemsPage.beginTakeoffButton.click();
        await takeoffPage.hasPageLoaded();

        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test 2 - ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff link in horizontal navigation from Systmes page', async () => {
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await takeoffPage.menuButton.click();
        await takeoffPage.clickSystmesLink();
        await secondaryNavigationPage.clickTakeoffLink();

        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test 3 - ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff link in horizontal navigation from drawings page', async () => {
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await takeoffPage.menuButton.click();
        await takeoffPage.clickDrawingsLink();
        await secondaryNavigationPage.clickTakeoffLink();
        await takeoffPage.hasPageLoaded();

        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test 4 - ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff button on systems page', async () => {
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await takeoffPage.menuButton.click();
        await takeoffPage.clickDrawingsLink();
        await drawingsPage.uploadSingleFile(drawingName);
        await secondaryNavigationPage.clickSystemsLink();
        await systemsPage.beginTakeoffButton.click();
        await takeoffPage.hasPageLoaded();

        await expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });

    it('Test 5 - ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff link in horizontal navigation from Systmes page', async () => {
        await takeoffPage.menuButton.click();
        await takeoffPage.clickSystmesLink();
        await secondaryNavigationPage.clickTakeoffLink();
        
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });

    it('Test 6 - ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff link in horizontal navigation from drawings page', async () => {
        await takeoffPage.menuButton.click();
        await takeoffPage.clickDrawingsLink();
        await secondaryNavigationPage.clickTakeoffLink();

        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });


})