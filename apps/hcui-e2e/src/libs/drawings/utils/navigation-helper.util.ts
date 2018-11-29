import { browser } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { browserWaitUntilUrlIs } from './browser-wait-helper.util';

export function checkIfUserIsLoggedIn() : any {
    const honeycombIndexPage = new HoneycombIndexPage();
    honeycombIndexPage.userAvatar.isDisplayed().then(() => {
        return true;
    }, () => {
        return false;
    })
}

export function logInIfUserIsNotAlreadyLoggedIn() : any {
    const honeycombIndexPage = new HoneycombIndexPage();
    honeycombIndexPage.userAvatar.isDisplayed().then(() => {}, 
    () => {
        this.logIn();
    })
};

export function navigateToLogInPage() : any {
    browser.driver.manage().window().maximize();
    browser.driver.get('http://localhost:4200/');
    browser.driver.sleep(1000);
};

export function logIn(){
    this.navigateToLogInPage();
    const loginPage = new LoginPage();
    loginPage.logIn('trimbleQA@gmail.com', 'Golden81!');
}

export function navigateToEstimatesPage() : any {
    browser.get('http://localhost:4200/estimates');
    browserWaitUntilUrlIs('http://localhost:4200/estimates', 1000);
}

export function navigateToViewEstimatesPage(): any {
    browser.get('http://localhost:4200/estimates/view');
    browserWaitUntilUrlIs('http://localhost:4200/estimates/view', 1000);
}



