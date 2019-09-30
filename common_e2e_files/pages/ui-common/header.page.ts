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

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.estimateName);

        return await this.estimateName.getText();

    };

    public async clickUserSettings(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userSettings);

        await this.userSettings.click();

    };

    public async getUserName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.userName);

        return await this.userName.getText();

    };

    public async getCompanyName(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.companyName);

        return await this.companyName.getText();

    };

    public async clickSignOutButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.signOutButton);

        await this.signOutButton.click();

    };

    public async clickSignOutPopupButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.signOutPopupButton);

        await this.signOutPopupButton.click();

    };

    public async clickMenuOnTakeoffScreenButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.menuOnTakeoffScreenButton);

        await this.menuOnTakeoffScreenButton.click();

    };

    public async clickCloseoutLinkOnMenuOnTakeoffScreen(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(HeaderPage.timeout, this.closeoutLinkOnMenuOnTakeoffScreen);

        await this.closeoutLinkOnMenuOnTakeoffScreen.click();

    };
    
}; // end HeaderPage