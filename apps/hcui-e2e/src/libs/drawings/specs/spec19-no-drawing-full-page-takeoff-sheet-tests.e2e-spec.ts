import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SystemsPage } from '../../systems/pages/systems.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { uploadSingleFile } from '../utils/upload-helper.util';

describe('No Drawing uploaded - full page takeoff sheet tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('NoDrawingsTakeoffSheetTests');
    const drawingName = 'E4.05 Roof Level Power Plan';
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const systemsPage = new SystemsPage();
    const takeoffPage = new TakeoffPage();

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff button on systems page', async () => {
        secondaryNavigationPage.clickSystemsLink();
        systemsPage.takeoffButton.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test 2 - ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff link in horizontal navigation from Systmes page', () => {
        takeoffPage.clickMenuButton();
        takeoffPage.clickSystmesLink();
        secondaryNavigationPage.clickTakeoffLink();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test 3 - ensure that full page takeoff sheet is displayed when no drawings are uploaded when clicked on takeoff link in horizontal navigation from drawings page', () => {
        takeoffPage.menuButton.click();
        takeoffPage.clickDrawingsLink();
        secondaryNavigationPage.clickTakeoffLink();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/ticksheet');
    });

    it('Test 4 - ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff button on systems page', async () => {
        takeoffPage.menuButton.click();
        takeoffPage.clickDrawingsLink();
        uploadSingleFile(drawingName);
        secondaryNavigationPage.clickSystemsLink();
        systemsPage.takeoffButton.click();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });

    it('Test 5 - ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff link in horizontal navigation from Systmes page', () => {
        takeoffPage.menuButton.click();
        takeoffPage.clickSystmesLink();
        secondaryNavigationPage.clickTakeoffLink();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });

    it('Test 6 - ensure that takeoff canvas is displayed when a drawing is uploaded and when clicked on takeoff link in horizontal navigation from drawings page', () => {
        takeoffPage.menuButton.click();
        takeoffPage.clickDrawingsLink();
        secondaryNavigationPage.clickTakeoffLink();
        expect(browser.getCurrentUrl()).toEqual(browser.baseUrl + '/takeoff');
    });


})