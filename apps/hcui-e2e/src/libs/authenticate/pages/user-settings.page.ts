import { browser, by } from 'protractor';

export class UserSettingsPage {
    mcaaTokenButton = browser.element(by.id('mcaaTokenButton'));
    mccaaLinkDate = browser.element(by.id('mcaaLinkDate'));
}