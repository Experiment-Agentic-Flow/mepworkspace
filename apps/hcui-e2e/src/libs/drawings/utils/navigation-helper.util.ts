import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
//import { EstimatesPage } from '../pages/estimates.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { CreateViewDeleteEstimatesHelperUtil} from './create-view-delete-estimates-helper.util';
import { ViewEstimatesPage } from '../pages/view-estimates.page';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';

export class NavigationHelperUtil {  

    navigateToLogInPage() : any {
        browser.driver.manage().window().maximize();
        browser.driver.get('http://localhost:4200/');
        browser.driver.sleep(1000);
    };

    navigateToDrawingsPage() {    
        this.navigateToLogInPage();
        const loginPage = new LoginPage();
        loginPage.logIn('trimbleQA@gmail.com','Golden81!');
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickDrawingsLink();        
    };

    navigateToEstimatePageAfterLogIn(){
        this.navigateToLogInPage();    
        const loginPage = new LoginPage();

        loginPage.logIn('trimbleQA@gmail.com','Golden81!');  
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickEstimateLink();
    };

    navigateToEstimatePage(): any {
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickEstimateLink(); 
    }

    
    navigateToDrawingsPageFromViewEstimatesPage(estimateName): any{
        const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        const vieweEstimatesPage = new ViewEstimatesPage();

        createViewDeleteEstimatesHelperUtil.createNewEstimate(estimateName);
        this.navigateToEstimatePage();
        createViewDeleteEstimatesHelperUtil.viewEstimate(estimateName);         
        vieweEstimatesPage.clickOnSerachedEstimate(estimateName);
    }

};