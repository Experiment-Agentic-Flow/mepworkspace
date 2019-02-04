import { browser, protractor } from 'protractor';
import { CreateEstimatePopUpPage } from '../pages/create-estimate-pop-up.page';
import { EstimatesPage } from '../pages/estimates.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

function navigateToEstimatesPage(): any {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();

    browser.get(browser.baseUrl + '/estimates');

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}

export function createNewEstimates(...estimateNames) {
    const createEstimatePage = new CreateEstimatePopUpPage();
    const estimatesPage = new EstimatesPage();

    browser.waitForAngularEnabled(true);

    estimateNames.forEach((estimateName)=>{
        navigateToEstimatesPage();  
        estimatesPage.createEstimateButton.isDisplayed().then(() => {
            estimatesPage.clickCreateEstimateButton();
        }, () => {
            estimatesPage.clickCreateYourFirstEstimateButton();
        })
        createEstimatePage.enterEstimateName(estimateName);
        createEstimatePage.selectImperialUnit();
        createEstimatePage.saveEstimate();
    })    
}

export function deleteAllEstimates(): any {
    const estimatesPage = new EstimatesPage();

    navigateToEstimatesPage();
    estimatesPage.getAllEstimateNameElements().then((allEstimates) => {
        allEstimates.forEach((estimate) => {
            estimate.getText().then((estimateName) => {
                estimatesPage.clickDropDownMenuLink(estimateName);
                estimatesPage.getDeleteEstimateButtonElement(estimateName).click();

                browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);
                estimatesPage.deleteEstimatePopUp.click();

                browser.actions().mouseMove(estimatesPage.yesButtonOnDeleteEstimateDialogue).perform();
                estimatesPage.yesButtonOnDeleteEstimateDialogue.click();
                browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);
            })
        })
    })
}

/*export function deleteEstimates(estimateName): any {
    browser.waitForAngularEnabled(true);
    const estimatesPage = new EstimatesPage();

    navigateToEstimatesPage();
    const matchingEstimates = estimatesPage.getAllEstimateElementsWithSameNames(estimateName);
    matchingEstimates.count().then((noOfEstimates) => {
        for (let i = 1; i <= noOfEstimates; i++) {
            estimatesPage.clickDropDownMenuLink(estimateName);
            estimatesPage.getDeleteEstimateButtonElement(estimateName).click();

            browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);
            estimatesPage.deleteEstimatePopUp.click();

            browser.actions().mouseMove(estimatesPage.yesButtonOnDeleteEstimateDialogue).perform();
            estimatesPage.yesButtonOnDeleteEstimateDialogue.click();
            browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);

            browser.sleep(1000);
        }
    })
}*/

