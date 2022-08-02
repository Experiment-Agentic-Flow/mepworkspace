import { browser, by, element } from "protractor";
import { browserWaitUntilElementIsClickable } from "common_e2e_files/utils/browser-wait-helper.util";

export class LogInPage {
  static timeOut = 120000;

  userNameTextInput = element(by.css("input[id='user']"));
  passwordTextInput = element(by.css("input[id='password']"));
  signInButton = element(by.css("button[id='signin']"));

  async logIn(username, password): Promise<void> {
    await this.userNameTextInput.sendKeys(username);
    await this.passwordTextInput.sendKeys(password);
    await this.signInButton.click();
  }

}
