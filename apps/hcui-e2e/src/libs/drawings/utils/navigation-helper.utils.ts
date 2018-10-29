import { browser, by, element, $, $$ } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { CreateEstimatePage } from '../pages/create-estimate.page';
import { CreateViewDeleteEstimatesHelperUtil} from './create-view-delete-estimates-helper.utils';
import { ViewEstimatesPage } from '../pages/view-estimates.page';

export class NavigationHelperUtil {

    navigateToLogInPage() : any {
        browser.driver.manage().window().maximize();
        browser.driver.get('http://localhost:4200');
        browser.driver.sleep(5000);
    };

    navigateToDrawingsPage() {
        this.navigateToLogInPage();
        let loginPage = new LoginPage();
        loginPage.logIn('trimbleQA@gmail.com','Golden81!');
        let honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickDrawingsLink();        
    };

    navigateToEstimatePageAfterLogIn(){
        this.navigateToLogInPage();
        let loginPage = new LoginPage();
        loginPage.logIn('trimbleQA@gmail.com','Golden81!');
        let honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickEstimateLink();   
    };


    navigateToEstimatePage(): any {
        let honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.clickEstimateLink(); 
    }

    navigateToDrawingsPageFromViewEstimatesPage(estimateName): any{
        this.navigateToEstimatePageAfterLogIn();

        let createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        createViewDeleteEstimatesHelperUtil.createNewEstimate(estimateName);

        this.navigateToEstimatePage();

        createViewDeleteEstimatesHelperUtil.viewEstimate(estimateName);  
        
        let vieweEstimatesPage = new ViewEstimatesPage();
        vieweEstimatesPage.clickOnSerachedEstimate();
    }
};