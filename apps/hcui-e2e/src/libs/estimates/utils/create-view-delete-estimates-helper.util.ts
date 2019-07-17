import { browser, protractor } from 'protractor';
import { CreateEstimatePopUpPage } from '../pages/create-estimate-pop-up.page';
import { EstimatesPage } from '../pages/estimates.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

function navigateToEstimatesPage() {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();

    browser.get(browser.baseUrl + '/estimates');

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}

async function asyncNavigateToEstimatesPage() {
    const until = protractor.ExpectedConditions;
    const estimatesPage = new EstimatesPage();

    await browser.get(browser.baseUrl + '/estimates');

    const visibilityOfCreateYourFirstEstimateButton = until.visibilityOf(estimatesPage.createYourFirstEstimateButton);
    const visibilityOfCreateEstimateButton = until.visibilityOf(estimatesPage.createEstimateButton);

    await browser.wait(until.or(visibilityOfCreateEstimateButton, visibilityOfCreateYourFirstEstimateButton), 8000);
}

export function createNewEstimates(...estimateNames) {
    const createEstimatePage = new CreateEstimatePopUpPage();
    const estimatesPage = new EstimatesPage();

    browser.waitForAngularEnabled(true);

    estimateNames.forEach((estimateName) => {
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

export async function createNewEstimate(estimateName) {
    const createEstimatePage = new CreateEstimatePopUpPage();
    const estimatesPage = new EstimatesPage();

    await browser.waitForAngularEnabled(true);

    await asyncNavigateToEstimatesPage();
    await estimatesPage.createEstimateButton.isDisplayed().then(() => {
        estimatesPage.clickCreateEstimateButton();
    }, () => {
        estimatesPage.clickCreateYourFirstEstimateButton();
    })
    await createEstimatePage.enterEstimateName(estimateName);
    await createEstimatePage.selectImperialUnit();
    await createEstimatePage.saveEstimate();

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
                //estimatesPage.deleteEstimatePopUp.click();

                browser.actions().mouseMove(estimatesPage.deleteButtonOnDeleteEstimateDialogue).perform();
                estimatesPage.deleteButtonOnDeleteEstimateDialogue.click();
                browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp, 1000);
            })
        })
    })
}




