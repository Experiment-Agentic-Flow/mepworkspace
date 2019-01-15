import { browser, by } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { EstimatesPage } from '../pages/estimates.page';
import { navigateToEstimatesPage } from '../../../app/utils/navigation-helper.util';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export function createNewEstimate(estimateName) {
    const createEstimatePage = new CreateEstimatePage();
    const estimatesPage = new EstimatesPage();

    browser.waitForAngularEnabled(true);
    browser.executeScript('window.scrollTo(0,0);');

    browser.getCurrentUrl().then((currentUrl) => {
        if (currentUrl !== browser.baseUrl + '/estimates') { 
            navigateToEstimatesPage();
        }
    })
    
    estimatesPage.createEstimateButton.isDisplayed().then(() => {
        estimatesPage.clickCreateEstimateButton();
    }, () => {
        estimatesPage.clickCreateYourFirstEstimateButton();
    })
    createEstimatePage.enterEstimateName(estimateName);
    createEstimatePage.saveEstimate();
}

export function deleteEstimates(estimateName): any {
    navigateToEstimatesPage();

    const estimatesPage = new EstimatesPage();
    // Removed filtering via search box as the delete functionality is broken when estimates are filtered.
    // Also as we are seraching for all estimates using the name the search filter is not necessary.
    // estimatesPage.enterEstimateNameInSearchBox(estimateName);

    const matchingEstimates = browser.element.all(by.cssContainingText("h5", '' + estimateName));
    matchingEstimates.count().then((noOfEstimates) => {
        for (let i = 1; i <= noOfEstimates; i++) {

            browser.actions().mouseMove(matchingEstimates.last()).perform();
            browserWaitUntilVisibilityOf(estimatesPage.deleteEstimateButton, 1000);
            estimatesPage.deleteEstimateButton.click();

            browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);
            estimatesPage.deleteEstimatePopUp.click();

            browser.actions().mouseMove(estimatesPage.yesButtonOnDeleteEstimateDialogue).perform();
            estimatesPage.yesButtonOnDeleteEstimateDialogue.click();
            browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);

            browser.sleep(1000);
        }
    })
}

