import { browser, by } from 'protractor';
import { EventHandler } from '../../../common/handlers/event-handler';

export class QuotesSliderPage {
    createContactDropDownlist = browser.element(by.id('contact-select-container')).element(by.tagName('ng-select'));
    contact = this.createContactDropDownlist.element(by.tagName('ng-dropdown-panel')).element(by.cssContainingText('span.ng-tag-label','Add item'));
    contactInputBox = this.createContactDropDownlist.element(by.css('[class="ng-input"]')).element(by.tagName('input'))
    confirmSendForQuoteButton = browser.element(by.id("confirm-send-quote-button"));

    eventHandler = new EventHandler();

    async clickConfirmSendForQuoteButton(): Promise<void> {
        await this.eventHandler.Click(this.confirmSendForQuoteButton);
    }

    async clickCreateContactDropDownList(): Promise<void> {
        await this.eventHandler.Click(this.createContactDropDownlist);
    }

    async enterContact(contact: string): Promise<void> {
        await  this.eventHandler.sendKeys(contact,this.contactInputBox);
    }

    async selectContact(): Promise<void> {
        await this.eventHandler.Click(this.contact);
    }
}