import { browser, by } from 'protractor';
import { browserWaitUntilElementIsClickable } from '../../libs/common/utils/browser-wait-helper.util';

export class HoneycombIndexPage {
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));

    userSettings = browser.element(by.id('userSettings'));

    settingsCog= browser.element(by.id('settings-cog'));
    companySettingsMenuLink= browser.element(by.id('companySettingsMenuLink')); 
        
    async getSelectedEstimateName(): Promise<string> {
        return await this.selectedEstimateName.getText();
    }

    async isEstimateNameDisplayed(): Promise<boolean> {
        return this.selectedEstimateName.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    async clickUserSettingsButton(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.userSettings, 120000);
        await this.userSettings.click();
    }

    async clickSettingsCog(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.settingsCog, 120000);
        await this.settingsCog.click();
    }

    async clickCompanySettingsMenuLink(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.companySettingsMenuLink, 120000);
        await this.companySettingsMenuLink.click();
    }
}