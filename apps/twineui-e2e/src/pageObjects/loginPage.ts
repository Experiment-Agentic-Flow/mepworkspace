import { element, by, browser } from 'protractor'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { LeftNavigationPanel } from './leftNavigationPanel';

const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const leftNavigationPanel = new LeftNavigationPanel();

const jsonLogin = require('../testData/loginData.json');

export class LoginPage {
    headerSignin = element(by.className("header-lbl1 txt-center"));
    userNameTextInput = element(by.css("input[id='user']"));
    passwordTextInput = element(by.css("input[id='password']"));
    signInButton = element(by.css("button[id='signin']"));

    //Method to sign in to Twine
    login(username, password): void {
        // browser.getCurrentUrl().then((currentUrl) => {
        //     if (currentUrl === "https://dev-twine.trimbleplatform.ninja/") {
        //        common.clickOnElement(leftNavigationPanel.librariesLink);
        //         browserWaitHelper.waitForTextToBePresentInElement(this.headerSignin, jsonLogin.title.signInDev);
        //     } else {
        //         browserWaitHelper.waitForTextToBePresentInElement(this.headerSignin, jsonLogin.title.signInLocal);
        //     }
        // })
        // this.userNameTextInput.sendKeys(username);
        // this.passwordTextInput.sendKeys(password);
        // this.signInButton.click();
        // browser.sleep(5000);
        // browser.driver.navigate().refresh();
        browserWaitHelper.waitForTextToBePresentInElement(this.headerSignin, jsonLogin.title.signInDev);
        this.userNameTextInput.sendKeys(username);
        this.passwordTextInput.sendKeys(password);
        this.signInButton.click();
    }
}
