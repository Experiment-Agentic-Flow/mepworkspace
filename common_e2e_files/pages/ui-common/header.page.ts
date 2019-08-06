import {browser, by, element, $, $$, protractor} from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';



export class HeaderPage {



    estimateName = element(by.css('[data-test="selected-estimate-name"]'));
    companyName = element(by.css('[class="company-name"]'));
    userName = element(by.css('[class="user-name"]'));    
    userSettings = element(by.id('userSettings'));
    signOutButton = element(by.id('settingsLogout'));
    signOutPopupButton = element(by.css('[aria-label="Sign Out"]'));
    menuOnTakeoffScreenButton = element(by.id('verticalMenuOpen'));
    closeoutLinkOnMenuOnTakeoffScreen = element(by.css('[data-test="closeout-link"]'));

    

    static timeout = 5000;



    public getEstimateName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.estimateName);

        return this.estimateName.getText();

    };

    public clickUserSettings(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userSettings);

        this.userSettings.click();
    };

    public getUserName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userName);

        return this.userName.getText();
    };

    public getCompanyName(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.companyName);

        return this.companyName.getText();

    };

    public clickSignOutButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.signOutButton);

        this.signOutButton.click();

    };

    public clickSignOutPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.signOutPopupButton);

        this.signOutPopupButton.click();

    };

    public clickMenuOnTakeoffScreenButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.menuOnTakeoffScreenButton);

        this.menuOnTakeoffScreenButton.click();

    };

    public clickCloseoutLinkOnMenuOnTakeoffScreen(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.closeoutLinkOnMenuOnTakeoffScreen);

        this.closeoutLinkOnMenuOnTakeoffScreen.click();

    };
    
}; // end HeaderPage