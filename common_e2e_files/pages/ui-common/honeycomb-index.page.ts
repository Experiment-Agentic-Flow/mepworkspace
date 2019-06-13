import { browser, by } from 'protractor';

export class HoneycombIndexPage {
    userSettings = browser.element(by.id('userSettings'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
        
    getSelectedEstimateName() : any {
        return this.selectedEstimateName.getText();
    }
}