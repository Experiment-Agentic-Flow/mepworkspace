import { browser, by } from "protractor";

export class SystemsPage {
    takeoffButton = browser.element(by.id('btnBeginTakeoff'));
}