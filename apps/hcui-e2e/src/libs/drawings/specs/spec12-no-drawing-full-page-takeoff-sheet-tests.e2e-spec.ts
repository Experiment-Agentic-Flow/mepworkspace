import { createNewEstimates, deleteAllEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SystemsPage } from '../../systems/pages/systems.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { DrawingsPage } from '../pages/drawings.page';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { TicksheetPage } from '../../ticksheet/pages/ticksheet.page';
import { navigateToDrawingsPage, navigateToSystemsPage } from '../../common/utils/navigation-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec12 - No Drawing uploaded - full page takeoff sheet tests', () => {
    const estimateName = generateUniqueName('NoDrawingsTakeoffSheetTests');
    const drawingName = 'E1.1 - Trimble WCO';
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const systemsPage = new SystemsPage();
    const takeoffPage = new TakeoffPage();
    const drawingsPage = new DrawingsPage();
    const ticksheetPage = new TicksheetPage();

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff button on systems page', async () => {
        await drawingsPage.clickSelectSystemButton();
        await systemsPage.clickBeginTakeoffButton();

        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test02 ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff link in horizontal navigation from Systmes page', async () => {
        await navigateToSystemsPage();
        await secondaryNavigationPage.clickTakeoffLink();

        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test03 ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff link in horizontal navigation from drawings page', async () => {
        await browserWaitUntilElementIsClickable(takeoffPage.navigateSummaryButton, 120000);
        await navigateToDrawingsPage();
        await secondaryNavigationPage.clickTakeoffLink();

        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test04 ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff button on systems page', async () => {
        await navigateToDrawingsPage();
        await drawingsPage.uploadSingleFile(drawingName);
        await secondaryNavigationPage.clickSystemsLink();
        await systemsPage.clickBeginTakeoffButton();
        await browser.sleep(2000);

        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });

    it('Test05 ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff link in horizontal navigation from Systmes page', async () => {
        await navigateToSystemsPage();
        await secondaryNavigationPage.clickTakeoffLink();
        
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });

    it('Test06 ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff link in horizontal navigation from drawings page', async () => {
        await navigateToDrawingsPage();
        await secondaryNavigationPage.clickTakeoffLink();

        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });


})