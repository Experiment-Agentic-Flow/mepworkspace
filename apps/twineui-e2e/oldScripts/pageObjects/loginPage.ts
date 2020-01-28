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
    public async login(username, password): Promise<void> {
        
        browserWaitHelper.waitForTextToBePresentInElement(this.headerSignin, jsonLogin.title.signInDev);
        
        await this.userNameTextInput.sendKeys(username);

        await this.passwordTextInput.sendKeys(password);

        await this.signInButton.click();
    };

}; // end LoginPage
