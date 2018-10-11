import{browser, element, by} from 'protractor';

export class LogInPage{
    username = browser.driver.findElement(by.id('user'));
    password = browser.driver.findElement(by.id('password'));    
    signInButton = browser.driver.findElement(by.id('signin'));
           
    logIn(name : string, password : string){
        this.username.clear();
        this.username.sendKeys(name);

        this.password.clear();
        this.password.sendKeys(password);

        this.signInButton.click();
    }
}