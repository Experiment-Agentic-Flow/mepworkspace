import {ElementArrayFinder, ElementFinder} from 'protractor/built/element'; 
import {browser, by, element, $, $$} from 'protractor/built'; 


 
export class LogonPage {
 

 
    userName = element(by.id('user')); 
    password = element(by.id('password')); 
    signIn = element(by.id('signin'));  
    failedLogonMessage = element(by.id('error'));    
    

    // 101 seconds - 2000 users at 20 per second is 100 seconds so use 101 to avoid collisions
    static numberOfMilliseconds = 101000;
    static randomWaitTimeToLogon = Math.floor(Math.random() * LogonPage.numberOfMilliseconds);
    static remainingWaitTimeBeforeStartingTest = LogonPage.numberOfMilliseconds - LogonPage.randomWaitTimeToLogon;



    /*
    public getPage(): any {

        //let randomNumber = 0;
        let randomNumber = Math.floor(Math.random() * 30001); // 30 seconds
        console.log('RandomNumber: ' + randomNumber + ' !!!');

        // Uncomment to have the logon have a delayed start - ex. load testing
        //browser.sleep(randomNumber);
 
        // this allows me to use the element(...) syntax  
        // instead of browser.driver.findElement(...) since this isn't an angular.js page 
        browser.ignoreSynchronization = true;
        
        let HCUI_url = browser.params.HCUI_url;
        browser.driver.get(HCUI_url);
 
    };

    public getLCCPage(): any {

        // wait before running tests - limit of Tpaas only allowing 20 users per second
        // 101 seconds - 2000 users at 20 per second is 100 seconds so use 101 to avoid collisions
        console.log('Random Wait Time To Logon: ' + LogonPage.randomWaitTimeToLogon + ' !!!');
        //browser.sleep(LogonPage.randomWaitTimeToLogon);
 
        // this allows me to use the element(...) syntax  
        // instead of browser.driver.findElement(...) since this isn't an angular.js page 
        browser.ignoreSynchronization = true;
        
        let LCC_url = browser.params.LCC_url;
        browser.driver.get(LCC_url);
 
    };

    */

   public getPage(url): any {

    //let randomNumber = 0;
    let randomNumber = Math.floor(Math.random() * 30001); // 30 seconds
    console.log('RandomNumber: ' + randomNumber + ' !!!');

    // Uncomment to have the logon have a delayed start - ex. load testing
    //browser.sleep(randomNumber);

    // this allows me to use the element(...) syntax  
    // instead of browser.driver.findElement(...) since this isn't an angular.js page 
    browser.ignoreSynchronization = true;   
    
    browser.driver.get(url);

};
 
    public enterEmail(email): any {
 
        this.userName.clear();
 
        this.userName.sendKeys(email);
 
    };
 
    public enterPassword(pwd): any { 

        this.password.clear();
 
        this.password.sendKeys(pwd);
 
    };
 
    public clickSignIn(): any {
 
        this.signIn.click();

    };

    public returnFailedLogonMessage(): any {

        return this.failedLogonMessage.getText();

    };
 
}; // end LogonPage