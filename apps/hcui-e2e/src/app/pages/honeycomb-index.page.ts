import { browser, by } from 'protractor';

export class HoneycombIndexPage {
    userAvatar = browser.element(by.id('userAvatar'));
    selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]'));
        
    getSelectedEstimateName() : any {
        return this.selectedEstimateName.getText();
    }
}