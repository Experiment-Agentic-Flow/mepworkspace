import { browser, by, element, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../utilities/browserWaitHelper.util';


export class LogonPage {

    userName = element(by.id('enter_username')).element(by.css('[name="username"]')); 
    password = element(by.id('enter_password')).element(by.css('[name="password"]')); 
    nextButtonTidLogon = element(by.id('enter_username')).element(by.buttonText('Next')); 
    signIn = element(by.id('enter_password')).element(by.buttonText('Sign in'));
    acceptCookiesButton = element(by.id('onetrust-accept-btn-handler'));

    static timeout = 5000;

    public async getPage() {

        browser.waitForAngularEnabled(false);

        let url = browser.params.url;
        await browser.driver.get(url);
    }

    public async enterEmail(email): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilVisibilityOf(LogonPage.timeout, this.userName);
        await this.userName.clear();
        await this.userName.sendKeys(email);
    };

    public async enterPassword(pwd): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilVisibilityOf(LogonPage.timeout, this.password);
        await this.password.clear();
        await this.password.sendKeys(pwd);
    };

    public async clickNextButtonTidLogon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        
        await browserWaitHelper.browserWaitUntilPresenceOf(LogonPage.timeout, this.nextButtonTidLogon);
        await this.nextButtonTidLogon.click();

    };

    public async clickSignIn(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilVisibilityOf(LogonPage.timeout, this.signIn);
        await this.signIn.click();
    };

    public async clickAcceptCookiesButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        
        await browserWaitHelper.browserWaitUntilElementToBeClickable(LogonPage.timeout, this.acceptCookiesButton);
        await this.acceptCookiesButton.click();
    };


} // end LogonPage
