import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export function navigateToEstimatesPageFromDrawingPage(): any {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();

    browser.get(browser.baseUrl + '/estimates');

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}


