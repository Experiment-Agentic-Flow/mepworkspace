import { browser, by, element, protractor } from 'protractor/built'

export class BrowserWaitHelper {
    
    public async browserWaitUntilInvisibilityOf(timeout, elementName): Promise<any> {

        let until = protractor.ExpectedConditions;

        await browser.wait(until.invisibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - invisibilityOf for element:' + elementName.locator().toString() + '!!!');

    };

    public async browserWaitUntilVisibilityOf(timeout, elementName): Promise<any> {

        let until = protractor.ExpectedConditions;

        await browser.wait(until.visibilityOf(elementName), timeout, 'Element taking too long to appear in the DOM - visibilityOf for element:' + elementName.locator().toString() + '!!!');

    };

    public async browserWaitUntilRedBlueChannelsCreated(timeout, elementName): Promise<any> {

        let until = protractor.ExpectedConditions;

        await browser.wait(until.invisibilityOf(elementName), timeout, 'Drawing not fully converted');

    };

    public async browserWaitUntilPresenceOf(timeout, elementName): Promise<any> {

        let until = protractor.ExpectedConditions;

        await browser.wait(until.presenceOf(elementName), timeout, 'Element taking too long to appear in the DOM - presenceOf for element:' + elementName.locator().toString() + '!!!');

    };

    public async browserWaitUntilElementToBeClickable(timeout, elementName): Promise<any> {

        let until = protractor.ExpectedConditions;

        await browser.wait(until.elementToBeClickable(elementName), timeout, 'Element taking too long to appear in the DOM - presenceOf for element:' + elementName.locator().toString() + '!!!');

    };

};