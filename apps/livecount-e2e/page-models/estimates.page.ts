import {browser,by,element,$,$$, protractor} from 'protractor/built';
import { BrowserWaitHelper } from '../specHelperFiles/browserWait.helper';
import { EventHandler } from '../handlers/event-handler';
export class EstimatesPage {

    constructor() {
        this.BrowserWaitHelper = new BrowserWaitHelper()
        this.EventHandler = new EventHandler();
      }

    BrowserWaitHelper: BrowserWaitHelper
    EventHandler: EventHandler

    //element locators
    filterEstimatesField = element(by.id('estimate-filter-box'));
    createEstimateButton = element(by.id('estimate-create-button'));
    userSettingsButton = element(by.id('userSettings'));
    userAccountCompanyName = element(by.className('company-name'));
    userAccountUserName = element(by.className('user-name'));

    static timeout = 10000;

    public async isDisplayedFilterEstimatesField (): Promise <any> {
        await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.filterEstimatesField, EstimatesPage.timeout);
        return await this.EventHandler.isElementDisplayed(this.filterEstimatesField)
    };

    public async isDisplayedCreateEstimateButton(): Promise <any> {
        await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.createEstimateButton, EstimatesPage.timeout);
        return await this.EventHandler.isElementDisplayed(this.createEstimateButton)
    };

    public async getTextUserAccountCompanyName() : Promise <any> {;
        return await this.EventHandler.GetElementText(this.userAccountCompanyName);
    };

    public async getTextUserAccountUserName() : Promise <any> {
        return await this.EventHandler.GetElementText(this.userAccountUserName);
    };

    public async clickCreateEstimateButton() : Promise <any> {
        return await this.EventHandler.GetElementText(this.createEstimateButton);
    };

}; // end EstimatesPage