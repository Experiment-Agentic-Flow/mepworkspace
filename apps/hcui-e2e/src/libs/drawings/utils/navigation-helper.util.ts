import { browser } from 'protractor';
import { LoginPage } from '../pages/logIn.page';
import { HoneycombIndexPage } from '../pages/honeycomb-index.page';
import { browserWaitUntilUrlIs } from './browser-wait-helper.util';

export function logInIfUserIsNotAlreadyLoggedIn() : any {
    const honeycombIndexPage = new HoneycombIndexPage();
    honeycombIndexPage.userAvatar.isDisplayed().then(() => {}, 
    () => {
        this.logIn();
    })
};

export function logIn(){
    browser.driver.manage().window().maximize();
    browser.driver.get(browser.params.url);
    const loginPage = new LoginPage();
    loginPage.logIn('trimbleQA@gmail.com', 'Golden81!');
}

export function navigateToEstimatesPage() : any {
    browser.get(browser.params.url+'/estimates');
    browserWaitUntilUrlIs(browser.params.url+'/estimates', 1000);
}

export function navigateToViewEstimatesPage(): any {
    browser.get(browser.params.url+'/estimates/view');
    browserWaitUntilUrlIs(browser.params.url+'/estimates/view', 1000);
}



