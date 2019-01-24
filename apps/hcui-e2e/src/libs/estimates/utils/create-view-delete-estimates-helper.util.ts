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

