import { element, by, browser } from 'protractor'

export class LoginPage {
    headerSignin = element(by.className("header-lbl1 txt-center"));
    userNameTextInput = element(by.css("input[id='user']"));
    passwordTextInput = element(by.css("input[id='password']"));
    signInButton = element(by.css("button[id='signin']"));

    login(username, password): void {
        this.userNameTextInput.sendKeys(username);
        this.passwordTextInput.sendKeys(password);
        this.signInButton.click();
        browser.sleep(10000);
        browser.driver.navigate().refresh();
    }
}
