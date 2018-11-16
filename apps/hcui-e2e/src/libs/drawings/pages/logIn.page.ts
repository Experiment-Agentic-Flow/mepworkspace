import { browser, by } from 'protractor';
import { BrowserWaitHelperUtil} from '../utils/browser-wait-helper.util';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';

export class LoginPage {
    username = browser.driver.findElement(by.id('user'));
    password = browser.driver.findElement(by.id('password'));
    signInButton = browser.driver.findElement(by.id('signin'));

    logIn(name: string, password: string) {
        const honeycombIndexPage = new HoneycombIndexPage();

        this.username.clear();
        this.username.sendKeys(name);

        this.password.clear();
        this.password.sendKeys(password);

        this.signInButton.click();
        browser.driver.wait(result=>{
            return honeycombIndexPage.estimateLink.isDisplayed();
        },100000);
    }
}