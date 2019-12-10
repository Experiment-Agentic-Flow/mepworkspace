import { browser, by } from 'protractor';

export class HoneycombIndexPage {
    userSettings = browser.element(by.id('userSettings'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
        
    async getSelectedEstimateName(): Promise<string> {
        return await this.selectedEstimateName.getText();
    }

    async clickUserSettingsButton(): Promise<void> {
        await this.userSettings.click();
    }
}