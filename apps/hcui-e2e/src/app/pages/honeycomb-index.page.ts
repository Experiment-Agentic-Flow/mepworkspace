import { browser, by } from 'protractor';
import { browserWaitUntilElementIsClickable } from '../../libs/common/utils/browser-wait-helper.util';

export class HoneycombIndexPage {
    userSettings = browser.element(by.id('userSettings'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
    settingsMenu= browser.element(by.id('settings-cog'));
    companySettings= browser.element(by.id('companySettingsMenuLink')); 
        
    async getSelectedEstimateName(): Promise<string> {
        return await this.selectedEstimateName.getText();
    }

    async clickUserSettingsButton(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.userSettings, 120000);
        await this.userSettings.click();
    }

    async clickNewSettingsButton(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.settingsMenu, 120000);
        await this.settingsMenu.click();
    }

    async clickcompanySettingsButton(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.companySettings, 120000);
        await this.companySettings.click();
    }

    async isEstimateNameDisplayed(): Promise<boolean> {
        return this.selectedEstimateName.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })

    }
}