import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { HoneycombIndexPage } from '../../authenticate/pages/honeycomb-index.page';


export function navigateToEstimatesPage(): any {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();
    const indexPage = new HoneycombIndexPage();

    // Use the estimate link if available as it is quicker than reloading 
    // the app which is what happens when we navigate to the url directly.
    indexPage.estimateLink.isDisplayed().then((linkDisplayed) => {
        if (linkDisplayed) {
            indexPage.clickEstimateLink();
        }
        else {
            browser.get(browser.params.url + '/estimates');
        }
    });

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}




