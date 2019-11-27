import { browser } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { browserWaitUntilUrlIs, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { CustomersPage } from '../../../app/pages/customers.page';
import { TermsOfServicePage } from '../../../app/pages/terms-of-service.page';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { LogInEmailFormPage } from '../pages/login-email-form.page';
import { LogInPasswordFormPage } from '../pages/login-password-form.page';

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
        await browser.driver.manage().window().maximize().catch(() => { });
        await browser.driver.get(browser.baseUrl);
        await browser.manage().timeouts().implicitlyWait(5000);
        const logInEmailFormPage = new LogInEmailFormPage();
        
        await logInEmailFormPage.enterEmail(browser.params.login.username);

        const logInPasswordFormPage = new LogInPasswordFormPage();

        await logInPasswordFormPage.enterPassword(browser.params.login.password);
        await logInPasswordFormPage.login();

        if (await browserWaitUntilUrlIs(TermsOfServicePage.pageUrl, 5000).catch(() => false)) {
            await termsOfServicePage.clickAcceptButton();
        }

        if (await browserWaitUntilUrlIs(CustomersPage.pageUrl, 8000).catch(() => false)) {
            await customersPage.selectCustomer(browser.params.login.customerName);
        }

        await browserWaitUntilUrlIs(EstimatesPage.pageUrl, 60000);
    }

    await browser.waitForAngularEnabled(isWaitForAngularEnabled);
}






