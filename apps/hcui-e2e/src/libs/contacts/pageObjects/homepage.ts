import { browser, ElementFinder, element, by, protractor } from 'protractor'

export class HomePage {
    extracthtml = element(by.tagName("html"));
    icSettings = element(by.id("userSettings"));
    tosTitle = element(by.className('text-center tos-title'));
    optLogout = element(by.xpath("//div[@id='settingsLogout']"));
    optAccept = element(by.id("acceptBtn"));
    optCreateEstimate = element(by.id('estimate-create-button'));
    optSignout = element(by.css("div.modal-blue-button .dx-button-text"));

    clickClose() {
        throw new Error("Method not implemented.");
    }

    async clickSettings(): Promise<void> {
        browser.sleep(1000);
        await this.icSettings.click();
    }
    async clickAccept(): Promise<void> {
        await this.optAccept.click();
    }
    async clickLogout(): Promise<void> {
        await this.optLogout.click();
    }
    async clickSignout(): Promise<void> {
        await this.optSignout.click();
    }
	
    // Method to Navigate to specific Screen
    async NavigateTo(elementIdentifier: any, elementIdentifier2?: any): Promise<void> {
        elementIdentifier.click();
        if (elementIdentifier2 != null && elementIdentifier2 !== "") {
            elementIdentifier2.click();
        }
    }
}