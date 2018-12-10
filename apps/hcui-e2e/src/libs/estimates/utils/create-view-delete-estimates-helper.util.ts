import { browser, by } from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { EstimatesPage } from '../pages/estimates.page';
import { navigateToEstimatesPage } from '../utils/navigation-helper.util';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';

export function createNewEstimate(estimateName){
    const createEstimatePage = new CreateEstimatePage();
    const estimatesPage = new EstimatesPage();

    browser.getCurrentUrl().then((currentUrl)=>{
        if(currentUrl === browser.params.url+'/estimates') { }
        else navigateToEstimatesPage();
    })    

    estimatesPage.createEstimateButton.isDisplayed().then(()=>{
        estimatesPage.clickCreateEstimateButton();
    },()=>{
        estimatesPage.clickCreateYourFirstEstimateButton();
    })
    createEstimatePage.enterEstimateName(estimateName);
    createEstimatePage.saveEstimate();
}

export function viewEstimate(estimateName){
    const estimatesPage = new EstimatesPage();
    
    navigateToEstimatesPage();
    estimatesPage.enterEstimateNameInSearchBox(estimateName);
}

export function deleteEstimates(estimateName):any {    
    viewEstimate(estimateName);
    const estimatesPage = new EstimatesPage();
    browser.element.all(by.cssContainingText("h5", '' + estimateName)).count().then((noOfEstimates) => { 
        for(let i=1; i<=noOfEstimates; i++){
            browser.actions().mouseMove(browser.element.all(by.cssContainingText("h5", '' + estimateName)).last()).perform();
            browserWaitUntilVisibilityOf(estimatesPage.deleteEstimateButton,1000);
            estimatesPage.deleteEstimateButton.click();      
            browserWaitUntilVisibilityOf(estimatesPage.deleteEstimatePopUp,1000);
            estimatesPage.deleteEstimatePopUp.click();
            browser.actions().mouseMove(estimatesPage.yesButtonOnDeleteEstimateDialogue).perform();
            estimatesPage.yesButtonOnDeleteEstimateDialogue.click(); 
            browserWaitUntilInvisibilityOf(estimatesPage.deleteEstimatePopUp,1000);
            browser.sleep(1000);
        }
    })
}

