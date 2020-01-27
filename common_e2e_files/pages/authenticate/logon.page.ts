import {ElementArrayFinder, ElementFinder} from 'protractor/built/element'; 
import {browser, by, element, $, $$} from 'protractor/built'; 


 
export class LogonPage {
 

    userName = element(by.id('email'));
    password = element(by.id('password')); 
    signIn = element(by.css('[class="btn btn-block btn-trimble-yellow"]'));    
    //failedLogonMessage = element(by.css('[class="alert alert-info"]'));
    failedLogonMessage = element(by.css('[class="alert alert-danger"]'));
    nextButton = element(by.css('[class="btn btn-block btn-trimble-yellow"]'));
    twineEmail = element(by.id('user'));
    twinePassword = element(by.id('password'));
    twineSignInButton = element(by.id('signin'));
    

    // 101 seconds - 2000 users at 20 per second is 100 seconds so use 101 to avoid collisions
    static numberOfMilliseconds = 101000;
    static randomWaitTimeToLogon = Math.floor(Math.random() * LogonPage.numberOfMilliseconds);
    static remainingWaitTimeBeforeStartingTest = LogonPage.numberOfMilliseconds - LogonPage.randomWaitTimeToLogon;



   public async getPage(url): Promise<any> {

    //let randomNumber = 0;
    //let randomNumber = await Math.floor(Math.random() * 30001); // 30 seconds
    const randomNumber = Math.floor(Math.random() * 30001); // 30 seconds
    console.log('RandomNumber: ' + randomNumber + ' !!!');

    // Uncomment to have the logon have a delayed start - ex. load testing
    //browser.sleep(randomNumber);

    // this allows me to use the element(...) syntax  
    // instead of browser.driver.findElement(...) since this isn't an angular.js page 
    browser.ignoreSynchronization = true;
    
    await browser.driver.get(url);

    };
 
    public async enterEmail(email): Promise<any> {
 
        await this.userName.clear();
 
        await this.userName.sendKeys(email);
 
    };
 
    public async enterPassword(pwd): Promise<any> { 

        await this.password.clear();
 
        await this.password.sendKeys(pwd);
 
    };
 
    public async clickSignIn(): Promise<any> {
 
        await this.signIn.click();

    };

    public async returnFailedLogonMessage(): Promise<any> {

        return await this.failedLogonMessage.getText();

    };

    public async clickNextButton(): Promise<any> {

        await this.nextButton.click();

    };

    public async enterTwineEmail(email): Promise<any> {
 
        await this.twineEmail.clear();
 
        await this.twineEmail.sendKeys(email);
 
    };
 
    public async enterTwinePassword(pwd): Promise<any> { 

        await this.twinePassword.clear();
 
        await this.twinePassword.sendKeys(pwd);
 
    };

    public async clickTwineSignInButton(): Promise<any> {

        await this.twineSignInButton.click();

    };
 
}; // end LogonPage