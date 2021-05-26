import { browser } from 'protractor';
import { HoneycombIndexPage } from '../../../app/pages/honeycomb-index.page';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';
import { CustomersPage } from '../../../app/pages/customers.page';
import { TermsOfServicePage } from '../../../app/pages/terms-of-service.page';
import { LogInEmailFormPage } from '../pages/login-email-form.page';
import { LogInPasswordFormPage } from '../pages/login-password-form.page';
import { resetRegionSettings } from './region-settings-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { UserSettingsPage } from '../pages/user-settings.page';

async function loginHoneyComb() {
    const honeycombIndexPage = new HoneycombIndexPage();

    try {
        await honeycombIndexPage.userSettings.isDisplayed();
    }
    catch {
        await browser.waitForAngularEnabled(false);
        await browser.driver.manage().window().maximize().catch(() => { });
        await browser.driver.get(browser.baseUrl);
        await browser.driver.sleep(1200);
        const logInEmailFormPage = new LogInEmailFormPage();
        await logInEmailFormPage.acceptAllCookies();
        await logInEmailFormPage.enterEmail(browser.params.login.username);

        const logInPasswordFormPage = new LogInPasswordFormPage();

        await logInPasswordFormPage.enterPassword(browser.params.login.password);
        await logInPasswordFormPage.login();
        await browser.waitForAngularEnabled(true);
    }
}

export async function login() {
    await loginHoneyComb();
    await selectCustomer();
    await acceptEula();
    await browserWaitUntilUrlIs(EstimatesPage.pageUrl, 60000);
}

export async function loginWithoutRegion(customerName: string,secondCustFlag:boolean=false) {
    await loginHoneyComb();
    await browser.sleep(10000);
    await resetRegionSettings(customerName);
    await acceptEula();
    await selectCustomer(secondCustFlag);
}


export async function acceptEula(): Promise<void> {
    const termsOfServicePage = new TermsOfServicePage();

    if (await browserWaitUntilUrlIs(TermsOfServicePage.pageUrl, 10000).catch(() => false)) {
        await termsOfServicePage.clickAcceptButton();
    }
    await browser.sleep(1500)
}

export async function selectCustomer(selectCustomerName: boolean = false): Promise<void> {
    const customersPage = new CustomersPage();

    if (await browserWaitUntilUrlIs(CustomersPage.pageUrl, 8000).catch(() => false)) {
        if(selectCustomerName === true){
            await customersPage.selectCustomer(browser.params.login.customerName1);
        }else {
            await customersPage.selectCustomer(browser.params.login.customerName);
        }
    }
}

export async function logout(){
    const honeycombIndexPage = new HoneycombIndexPage();
    const userSettingsPage = new UserSettingsPage();
    await honeycombIndexPage.clickUserSettingsButton();
    await userSettingsPage.clickSignOutButton();
    await userSettingsPage.clickSignOutPromptButton();
    await browserWaitUntilUrlIs(browser.baseUrl+'/login', 10000);
}






