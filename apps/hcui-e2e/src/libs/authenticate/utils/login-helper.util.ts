import { browser } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { LoginPage } from '../pages/login.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { CustomersPage } from '../../../app/pages/customers.page';
import { TermsOfServicePage } from '../../../app/pages/terms-of-service.page';

export async function loginIfUserIsNotAlreadyLoggedIn() {
    const honeycombIndexPage = new HoneycombIndexPage();
    const customersPage = new CustomersPage();
    const termsOfServicePage = new TermsOfServicePage();

    try {
        await honeycombIndexPage.userSettings.isDisplayed();
    }
    catch {
        await browser.driver.manage().window().maximize();
        await browser.driver.get(browser.baseUrl);
        const loginPage = new LoginPage();
        await loginPage.login(browser.params.login.username, browser.params.login.password);
        const currentUrl = await browser.getCurrentUrl();
        if(currentUrl === browser.baseUrl + '/customers') 
        {
            await customersPage.selectCustomer(process.env.E2E_USER_CUSTOMER_NAME);  
            await browserWaitUntilUrlIs(browser.baseUrl + '/estimates', 120000);
        } 
        const isTermsOfServiceWindowDisplayed = await termsOfServicePage.isTermsOfServiceWindowDisplayed();
        if(isTermsOfServiceWindowDisplayed === true){
            await termsOfServicePage.clickAcceptButton();  
        }          
    }


}






