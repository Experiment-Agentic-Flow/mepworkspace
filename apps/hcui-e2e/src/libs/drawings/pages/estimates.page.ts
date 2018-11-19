import{browser, by} from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';

export class EstimatesPage{
    createYourFirstEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Create your first estimate')); 
    viewExistingEstimatesButton = browser.element(by.cssContainingText('span.dx-button-text','View Existing Estimates'));

    clickCreateYourFirstEstimateButton () : any {
        this.createYourFirstEstimateButton.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const createEstimatePage = new CreateEstimatePage();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,10000);    
    }

    clickViewExistingEstimatesButton() : any {
        this.viewExistingEstimatesButton.click();
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        browserWaitHelperUtil.browserWaitUntilUrlIs('http://localhost:4200/estimates/view',10000);
    }
}