import { browser, by } from 'protractor';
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
        this.browserWaitHelperUtil.browserWaitUntilUrlIs('http://localhost:4200/estimates/view',100000);
        this.viewEstimatesPage.enterEstimateNameInSearchBox(estimateName);
        this.browserWaitHelperUtil.browserWaitUntilVisibilityOf(browser.element(by.cssContainingText("h5",''+estimateName)),100000);
    }

    checkIfEstimateAlreadyExistsBeforeCreatingANewOne(estimateName): any {
        browser.get('http://localhost:4200/estimates/view');
        this.browserWaitHelperUtil.browserWaitUntilUrlIs('http://localhost:4200/estimates/view',100000);
        browser.element.all(by.cssContainingText("h5",''+estimateName)).count().then((count)=>{
            for(let i=1; i<=count; i++){
                this.deleteEstimate(estimateName);
            } 
        },()=>{

        })

    }

    createEstimateFromEstimatesPage(estimateName): any{
        this.checkIfEstimateAlreadyExistsBeforeCreatingANewOne(estimateName);
        this.createNewEstimate(estimateName);
    };

    deleteEstimate(estimateName) {
        this.viewEstimate(estimateName);
        this.viewEstimatesPage.deleteEstimate(estimateName);
    }
}