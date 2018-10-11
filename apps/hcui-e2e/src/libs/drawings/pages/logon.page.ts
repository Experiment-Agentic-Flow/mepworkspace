import{browser, element, by} from 'protractor';

export class LogOnPage{
    usernameInput = browser.driver.findElement(by.id('user'));
    passwordInput = browser.driver.findElement(by.id('password'));    
    signInButton = browser.driver.findElement(by.id('signin'));
           
    logIn(name : string, password : string){
        this.usernameInput.clear();
        this.usernameInput.sendKeys(name);

        this.passwordInput.clear();
        this.passwordInput.sendKeys(password);

        this.signInButton.click();
    }
}