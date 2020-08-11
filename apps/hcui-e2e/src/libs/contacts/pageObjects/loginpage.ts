import { browser, ElementFinder, element, by, protractor } from 'protractor'

export class LoginPage {
    txtUserName = element(by.id("email"));
    txtPassword = element(by.id("password"));
    btnSignIn = element(by.id("submit"));
    btnNext = element(by.id("next"));    

    login(username, password): void {
        this.txtUserName.sendKeys(username);
        this.btnNext.click();
        this.txtPassword.sendKeys(password);
        this.btnSignIn.click();
    }
}
