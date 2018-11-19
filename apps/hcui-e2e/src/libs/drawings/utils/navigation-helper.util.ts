import { browser } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { CreateViewDeleteEstimatesHelperUtil} from './create-view-delete-estimates-helper.util';
import { ViewEstimatesPage } from '../pages/view-estimates.page';

export class NavigationHelperUtil { 
    
    logInIfUserIsNotAlreadyLoggedInAndNavigateToEstimatesPage() : any {
        const honeycombIndexPage = new HoneycombIndexPage();
        honeycombIndexPage.userAvatar.isDisplayed().then(()=>{
            honeycombIndexPage.clickEstimateLink();
        },()=>{
            this.navigateToEstimatePageAfterLogIn();
        })
       
    };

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
    };
    
    navigateToDrawingsPageFromViewEstimatesPage(estimateName): any{
        const createViewDeleteEstimatesHelperUtil = new CreateViewDeleteEstimatesHelperUtil();
        createViewDeleteEstimatesHelperUtil.checkIfEstimateAlreadyExistsBeforeCreatingANewOne(estimateName);
        createViewDeleteEstimatesHelperUtil.createNewEstimate(estimateName);
        this.navigateToEstimatePage();
        createViewDeleteEstimatesHelperUtil.viewEstimate(estimateName);
        const vieweEstimatesPage = new ViewEstimatesPage();         
        vieweEstimatesPage.clickOnSerachedEstimate(estimateName);
    };

};