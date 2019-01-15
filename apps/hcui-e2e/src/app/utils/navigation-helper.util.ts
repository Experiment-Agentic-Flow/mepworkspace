import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { EstimatesPage } from '../../libs/estimates/pages/estimates.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { DrawingsPage } from '../../libs/drawings/pages/drawings.page';
import { TakeoffPage } from '../../libs/takeoff/pages/takeoff.page';

export function navigateToEstimatesPage(): any {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();
    const indexPage = new HoneycombIndexPage();

    indexPage.estimateLink.isPresent().then((linkExists) => {
        if (linkExists) {
            indexPage.clickEstimateLink();
        } else {
            browser.get(browser.baseUrl + '/estimates');
        }
    });

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}

export function navigateToDrawingsPage() : any {
    const takeoffPage = new TakeoffPage();

    takeoffPage.clickTrimbleLogo();
    takeoffPage.clickDrawingsLink();
}




