import { browser, ExpectedConditions } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { LoginPage } from '../pages/login.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { CustomersPage } from '../../../app/pages/customers.page';
import { TermsOfServicePage } from '../../../app/pages/terms-of-service.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

export async function loginIfUserIsNotAlreadyLoggedIn() {
    const isWaitForAngularEnabled = await browser.waitForAngularEnabled();
    await browser.waitForAngularEnabled(false);

    const honeycombIndexPage = new HoneycombIndexPage();
    const customersPage = new CustomersPage();
    const termsOfServicePage = new TermsOfServicePage();
    
    try {
        await honeycombIndexPage.userSettings.isDisplayed();
    }
    catch {
        await browser.driver.manage().window().maximize().catch(()=>{});
        await browser.driver.get(browser.baseUrl);
        const loginPage = new LoginPage();
        await loginPage.login(browser.params.login.username, browser.params.login.password);

        if(await browserWaitUntilUrlIs(TermsOfServicePage.pageUrl, 5000).catch(() => false)) {
            await termsOfServicePage.clickAcceptButton();  
        }

        if(await browserWaitUntilUrlIs(CustomersPage.pageUrl, 5000).catch(() => false)) 
        {
            await customersPage.selectCustomer(browser.params.login.customerName);  
        }

        await browserWaitUntilUrlIs(EstimatesPage.pageUrl, 60000);
    }

    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}






