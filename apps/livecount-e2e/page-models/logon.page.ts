import { browser, by, element, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../specHelperFiles/browserWait.helper';
import { EventHandler } from '../handlers/event-handler';

export class LogonPage {

    constructor() {
        this.EventHandler = new EventHandler();
        this.BrowserWaitHelper = new BrowserWaitHelper()
      }
    
    EventHandler: EventHandler;
    BrowserWaitHelper: BrowserWaitHelper

    //element locators
    userName = element(by.id('enter_username')).element(by.css('[name="username"]')); 
    password = element(by.id('enter_password')).element(by.css('[name="password"]')); 
    nextButton = element(by.id('enter_username')).element(by.buttonText('Next')); 
    signIn = element(by.id('enter_password')).element(by.buttonText('Sign in'));
    acceptCookiesButton = element(by.id('onetrust-accept-btn-handler'));

    static timeout = 10000;

    public async getPage() {
        let url = await browser.baseUrl;

        browser.waitForAngularEnabled(false);
        await browser.driver.get(url);
    };

    public async enterEmail(email): Promise<any> {
        await this.EventHandler.ClearAndClick(this.userName)
        await this.EventHandler.SendKeys(email, this.userName)
    };

    public async enterPassword(pwd): Promise<any> {
        await this.EventHandler.ClearAndClick(this.password)
        await this.EventHandler.SendKeys(pwd, this.password)
    };

    public async clickNextButtonTidLogon(): Promise<any> {
        await this.EventHandler.Click(this.nextButton);
    };

    public async clickSignIn(): Promise<any> {
        await this.EventHandler.Click(this.signIn);
    };

    public async clickAcceptCookiesButton(): Promise<any> {
        await this.EventHandler.Click(this.acceptCookiesButton);
    };


} // end LogonPage
