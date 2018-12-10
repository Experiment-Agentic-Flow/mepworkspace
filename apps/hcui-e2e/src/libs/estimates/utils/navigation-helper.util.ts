import { browser } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { protractor } from 'protractor/built/ptor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export function navigateToEstimatesPage() : any {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();
    browser.get(browser.params.url+'/estimates');

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton,visibilityOfCreateYourFirstEstimateButton),5000);
}




