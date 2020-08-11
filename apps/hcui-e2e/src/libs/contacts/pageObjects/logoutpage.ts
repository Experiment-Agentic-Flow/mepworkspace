import { browser, ElementFinder, element, by, protractor } from 'protractor'

export class LogoutPage {
    btnSignOut = element(by.xpath("//span[.='Sign Out']"));

    logout(): void {
        this.btnSignOut.click();
    }
}
