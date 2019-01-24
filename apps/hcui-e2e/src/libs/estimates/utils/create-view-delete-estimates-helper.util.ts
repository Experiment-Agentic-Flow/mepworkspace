import { browser, protractor } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { EstimatesPage } from '../pages/estimates.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export function navigateToEstimatesPage() : any {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();
    
    browser.get(browser.baseUrl + '/estimates');

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}

export function createNewEstimate(estimateName) {
    const createEstimatePage = new CreateEstimatePage();
    const estimatesPage = new EstimatesPage();

    browser.waitForAngularEnabled(true);
    
    this.navigateToEstimatesPage();
    
    estimatesPage.createEstimateButton.isDisplayed().then(() => {
        estimatesPage.clickCreateEstimateButton();
    }, () => {
        estimatesPage.clickCreateYourFirstEstimateButton();
    })
    createEstimatePage.enterEstimateName(estimateName);
    createEstimatePage.saveEstimate();
}

export function deleteEstimates(estimateName): any {
    browser.waitForAngularEnabled(true);
    const estimatesPage = new EstimatesPage();

    navigateToEstimatesPage();
    estimatesPage.enterEstimateNameAndEnterKeyInSearchBox(estimateName);
    const matchingEstimates = estimatesPage.getAllMatchingEstimatesElement(estimateName);
    matchingEstimates.count().then((noOfEstimates) => {
        for (let i = 1; i <= noOfEstimates; i++) {
            estimatesPage.clickDropDownMenuLink(estimateName);
            browser.actions().mouseMove(estimatesPage.getDeleteEstimateButtonElement(estimateName)).perform();
            estimatesPage.getDeleteEstimateButtonElement(estimateName).click();

            browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);
            estimatesPage.deleteEstimatePopUp.click();

            browser.actions().mouseMove(estimatesPage.yesButtonOnDeleteEstimateDialogue).perform();
            estimatesPage.yesButtonOnDeleteEstimateDialogue.click();
            browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);

            browser.sleep(1000);
        }
    })
}

