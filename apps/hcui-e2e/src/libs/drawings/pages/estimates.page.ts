import{browser, by} from 'protractor';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';

export class EstimatesPage{
    createYourFirstEstimateButton = browser.element(by.cssContainingText("span.dx-button-text","Create your first estimate")); 
    viewExistingEstimatesButton = browser.element(by.cssContainingText("span.dx-button-text",'View Existing Estimates'));

    clickCreateYourFirstEstimateButton () : any {
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const createEstimatePage = new CreateEstimatePage();

        this.createYourFirstEstimateButton.click();
        browserWaitHelperUtil.browserWaitUntilVisibilityOf(createEstimatePage.createEstimatePopup,10000);    
    }

    clickViewExistingEstimatesButton() : any {
        const browserWaitHelperUtil = new BrowserWaitHelperUtil();
        const createEstimatePage = new CreateEstimatePage();
        const viewEstimatesPage = new ViewEstimatesPage();

        this.viewExistingEstimatesButton.click();
        browserWaitHelperUtil.browserWaitUntilUrlIs('http://localhost:4200/estimates/view',10000);
    }
}