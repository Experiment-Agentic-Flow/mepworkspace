import { browser, by, element, $, $$, ExpectedConditions } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { NavigationHelperUtil } from './navigation-helper.util';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { ViewEstimatesPage} from '../pages/view-estimates.page';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { EstimatesPage } from '../pages/estimates.page';

export class CreateViewDeleteEstimatesHelperUtil {
    honeycombIndexPage = new HoneycombIndexPage();
    createEstimatePage = new CreateEstimatePage();
    browserWaitHelperUtil = new BrowserWaitHelperUtil();
    viewEstimatesPage = new ViewEstimatesPage();
    estimatesPage = new EstimatesPage();

    createNewEstimate(estimateName){
        browser.getCurrentUrl().then((url)=>{
            const currentUrl = url.toString();
            if( url === 'http://localhost:4200/estimates'){
                this.estimatesPage.clickCreateYourFirstEstimateButton();                
            }else if (url === 'http://localhost:4200/estimates/view'){
                this.viewEstimatesPage.clickCreateEstimateButton();                
            }
        })   
        this.createEstimatePage.enterEstimateName(estimateName);
        this.createEstimatePage.saveEstimate();  
        this.browserWaitHelperUtil.browserWaitUntilUrlIs('http://localhost:4200/drawings',100000);
    }

    viewEstimate(estimateName){
        this.estimatesPage.clickViewExistingEstimatesButton(); 
    }

    deleteEstimate(estimateName) {
        this.viewEstimate(estimateName);
        this.viewEstimatesPage.deleteEstimate(estimateName);
    }
}