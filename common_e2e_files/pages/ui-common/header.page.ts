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

    

    static timeout = 15000;



    public async getEstimateName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.estimateName);
        
        let result = await this.estimateName.getText();

        return result;

    };

    public async clickUserSettings(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userSettings);

        await this.userSettings.click();

    };

    public async getUserName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userName);

        let result = await this.userName.getText();

        return result;

    };

    public async getCompanyName(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.companyName);

        let result = await this.companyName.getText();

        return result;

    };

    public async clickSignOutButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.signOutButton);

        await this.signOutButton.click();

    };

    public async clickSignOutPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.signOutPopupButton);

        await this.signOutPopupButton.click();

    };

    public async clickMenuOnTakeoffScreenButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.menuOnTakeoffScreenButton);

        await this.menuOnTakeoffScreenButton.click();

    };

    public async clickCloseoutLinkOnMenuOnTakeoffScreen(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.closeoutLinkOnMenuOnTakeoffScreen);

        await this.closeoutLinkOnMenuOnTakeoffScreen.click();

    };
    
}; // end HeaderPage