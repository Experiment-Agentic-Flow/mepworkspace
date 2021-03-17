import { browser, by } from 'protractor';
import { protractor } from 'protractor/built/ptor';
import { EventHandler } from '../../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../../common/helpers/common/browser-wait.helper';

export class QuotesSliderPage {
    quoteName = browser.element(by.id('send-quote-title-edit'));
    contact = browser.element(by.id('contact-select-container')).element(by.tagName('ng-select'));
    //contact = this.createContactDropDownlist.element(by.tagName('ng-dropdown-panel')).element(by.cssContainingText('span.ng-tag-label','Add item'));
    contactInputBox = this.contact.element(by.css('[class="ng-input"]')).element(by.tagName('input'))
    confirmSendForQuoteButton = browser.element(by.id("confirm-send-quote-button"));

    eventHandler = new EventHandler();

    async enterQuoteName(quoteName: string): Promise<void> {
        await this.eventHandler.sendKeys(quoteName+protractor.Key.ENTER, this.quoteName);
    }

    async clickConfirmSendForQuoteButton(): Promise<void> {
        await this.eventHandler.Click(this.confirmSendForQuoteButton);
    }

    // async clickContactField(): Promise<void> {
    //     await this.eventHandler.Click(this.contact);
    // }

    async enterContact(contact: string): Promise<void> {
        await this.eventHandler.Click(this.contact);
        await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.contactInputBox, 10000);
        await this.eventHandler.sendKeys(contact+protractor.Key.ENTER,this.contactInputBox);
    }

    // async selectContact(): Promise<void> {
    //     await this.eventHandler.Click(this.contact);
    // }
}