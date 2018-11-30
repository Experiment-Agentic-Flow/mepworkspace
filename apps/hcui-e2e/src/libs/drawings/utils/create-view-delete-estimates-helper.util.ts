import { browser, by } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { EstimatesPage } from '../pages/estimates.page';
import { navigateToEstimatesPage, navigateToViewEstimatesPage } from './navigation-helper.util';
import { browserWaitUntilNot, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from './browser-wait-helper.util';

export function createNewEstimate(estimateName){
    const createEstimatePage = new CreateEstimatePage();
    const estimatesPage = new EstimatesPage();

    navigateToEstimatesPage();
    estimatesPage.clickCreateYourFirstEstimateButton();
    createEstimatePage.enterEstimateName(estimateName);
    createEstimatePage.saveEstimate();
}

export function viewEstimate(estimateName){
    const viewEstimatesPage = new ViewEstimatesPage();
    const estimatesPage = new EstimatesPage();

    navigateToViewEstimatesPage();
    viewEstimatesPage.enterEstimateNameInSearchBox(estimateName);
}

export function checkIfEstimateAlreadyExists(estimateName): any {
    navigateToViewEstimatesPage();
    browser.element.all(by.cssContainingText("h5", '' + estimateName)).count().then(() => {
        return true;
    }, () => {
        return false;
    })
}

export function deleteEstimates(estimateName):any {    
    viewEstimate(estimateName);
    const viewEstimatesPage = new ViewEstimatesPage();
    browser.element.all(by.cssContainingText("h5", '' + estimateName)).count().then((noOfEstimates) => {        
        for(let i=1; i<=noOfEstimates; i++){
            browser.actions().mouseMove(browser.element.all(by.cssContainingText("h5", '' + estimateName)).last()).perform();
            browserWaitUntilVisibilityOf(viewEstimatesPage.deleteEstimateButton,1000);
            viewEstimatesPage.deleteEstimateButton.click();      
            browserWaitUntilVisibilityOf(viewEstimatesPage.deleteEstimatePopUp,1000);
            viewEstimatesPage.deleteEstimatePopUp.click();
            browser.actions().mouseMove(viewEstimatesPage.yesButtonOnDeleteEstimateDialogue).perform();
            viewEstimatesPage.yesButtonOnDeleteEstimateDialogue.click(); 
            browserWaitUntilInvisibilityOf(viewEstimatesPage.deleteEstimatePopUp,1000);
        }
    })
}

