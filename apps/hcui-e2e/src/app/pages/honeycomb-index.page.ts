import { browser, by } from 'protractor';

export class HoneycombIndexPage {
    userSettings = browser.element(by.id('userSettings'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
        
    async getSelectedEstimateName() {
        return await this.selectedEstimateName.getText();
    }
}