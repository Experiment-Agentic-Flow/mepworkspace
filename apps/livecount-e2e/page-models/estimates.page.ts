import {browser,by,element,$,$$, protractor} from 'protractor/built';
import { BrowserWaitHelper } from '../utilities/browserWaitHelper.util';


export class EstimatesPage {
    
    filterEstimatesField = element(by.id('estimate-filter-box'));
    createEstimateButton = element(by.id('estimate-create-button'));
    userAccountButton = element(by.id("userSettings"));
    userAccountCompanyName = element(by.className('company-name'));
    userAccountUserName = element(by.className('user-name'));

    static timeout = 10000;

    
    public async isDisplayedFilterEstimatesField (): Promise <any> {

        const browserWaitHelper = new BrowserWaitHelper();
        
        await browserWaitHelper.browserWaitUntilPresenceOf(EstimatesPage.timeout, this.filterEstimatesField);
        return await this.filterEstimatesField.isDisplayed();
    };

    public async isDisplayedCreateEstimateButton(): Promise <any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(EstimatesPage.timeout, this.createEstimateButton);
        return await this.createEstimateButton.isDisplayed();
    };

    public async clickUserAccountButton(): Promise <any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(EstimatesPage.timeout, this.userAccountButton);
        await this.userAccountButton.click()
    };

    public async getTextUserAccountCompanyName() : Promise <any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(EstimatesPage.timeout, this.userAccountCompanyName);
        return await this.userAccountCompanyName.getText();
    };

    public async getTextUserAccountUserName() : Promise <any> {
        
        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(EstimatesPage.timeout, this.userAccountUserName);
        return await this.userAccountUserName.getText();
    };

}; // end EstimatesPage