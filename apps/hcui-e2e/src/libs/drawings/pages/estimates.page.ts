import{browser, by} from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from '../utils/browser-wait-helper.util';

export class EstimatesPage{
    createYourFirstEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Create your first estimate')); 
    viewExistingEstimatesButton = browser.element(by.cssContainingText('span.dx-button-text','View Existing Estimates'));

    clickCreateYourFirstEstimateButton () : any {
        const createEstimatePage = new CreateEstimatePage();

        this.createYourFirstEstimateButton.click();       
        browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,1000);    
    }

    clickViewExistingEstimatesButton() : any {
        this.viewExistingEstimatesButton.click();
        browserWaitUntilUrlIs('http://localhost:4200/estimates/view',1000);
    }
}