import { browser, by, element } from 'protractor/built';

export class LogonPage {
  UserName = element(by.id('email'));
  Password = element(by.id('password'));
  SignIn = element(by.css('[class="btn btn-block btn-trimble-yellow"]'));
  FailedLogonMessage = element(by.css('[class="alert alert-danger"]'));
  NextButton = element(by.css('[class="btn btn-block btn-trimble-yellow"]'));

  // Used for load testing - do not remove
  // 101 seconds - 2000 users at 20 per second is 100 seconds so use 101 to avoid collisions
  // static numberOfMilliseconds = 101000;
  // static randomWaitTimeToLogon = Math.floor(Math.random() * LogonPage.numberOfMilliseconds);
  // static remainingWaitTimeBeforeStartingTest = LogonPage.numberOfMilliseconds - LogonPage.randomWaitTimeToLogon;

  public async GetPage(url): Promise<any> {
    // Used for load testing - do not remove
    //let randomNumber = 0;
    //let randomNumber = await Math.floor(Math.random() * 30001); // 30 seconds
    // const randomNumber = Math.floor(Math.random() * 30001); // 30 seconds
    // console.log('RandomNumber: ' + randomNumber + ' !!!');

    // Used for load testing - do not remove
    // Uncomment to have the logon have a delayed start - ex. load testing
    //browser.sleep(randomNumber);

    // this allows me to use the element(...) syntax
    // instead of browser.driver.findElement(...) since this isn't an angular.js page
    browser.ignoreSynchronization = true;

    await browser.driver.get(url);
  }

  public async EnterEmail(email): Promise<any> {
    await this.UserName.clear();

    await this.UserName.sendKeys(email);
  }

  public async EnterPassword(pwd): Promise<any> {
    await this.Password.clear();

    await this.Password.sendKeys(pwd);
  }

  public async ClickSignIn(): Promise<any> {
    await this.SignIn.click();
  }

  public async ReturnFailedLogonMessage(): Promise<any> {
    return await this.FailedLogonMessage.getText();
  }

  public async ClickNextButton(): Promise<any> {
    await this.NextButton.click();
  }
} // end LogonPage
